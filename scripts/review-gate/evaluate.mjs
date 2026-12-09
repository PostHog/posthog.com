import { InvalidRepositoryFile } from './github.mjs'
import { FORK_REASON, POLICY_FILE, matchesPaths, parseClassifier, parsePolicy, resolveRule } from './policy.mjs'

const CLASSIFIERS_DIR = '.github/classifiers'
const INVALID_POLICY_TITLE = 'Default branch policy file cannot be used'

function reviewCandidates(author, reviews) {
    const candidates = new Map()
    for (const { user, state } of reviews) {
        if (user?.type === 'User' && user.login && ['APPROVED', 'CHANGES_REQUESTED', 'DISMISSED'].includes(state)) {
            candidates.set(user.login.toLowerCase(), state)
        }
    }
    if (author?.type === 'User' && author.login) {
        const login = author.login.toLowerCase()
        if (!candidates.has(login)) candidates.set(login, 'AUTHOR')
    }
    return candidates
}

async function countSeats(set, candidates, canWrite) {
    const approvers = []
    let blocked = false
    const people = set.from.map((person) => person.toLowerCase())
    for (const [login, state] of candidates) {
        if (state === 'DISMISSED') continue
        if (people.length && !people.includes(login)) continue
        if (!(await canWrite(login))) continue
        if (state === 'CHANGES_REQUESTED') blocked = true
        else approvers.push(login)
    }
    return { ...set, filled: Math.min(approvers.length, set.count), blocked, approvers }
}

function people(set) {
    return set.from.length ? set.from.join(', ') : 'anyone with write access'
}

function markdown(text) {
    return text
        .replace(/[\r\n]+/g, ' ')
        .replace(/[&<>]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[char]))
        .replace(/[\\\x60*_[\]~]/g, '\\$&')
}

function checkPayload(mode, title, summary, text, conclusion) {
    return {
        conclusion,
        output: {
            title: mode === 'observe' ? `(observe mode) ${title}` : title,
            summary: summary.length > 65_000 ? summary.slice(0, 65_000) + '\n\nSummary truncated.' : summary,
            text,
        },
    }
}

function reviewPlan(mode, rules, uncovered, cacheText = '') {
    const seats = rules.flatMap((rule) => rule.seats)
    const missing = seats.find((set) => set.filled < set.count)
    const blocked = seats.some((set) => set.blocked)
    let title = 'Nothing ran, not blocking: no file is covered'
    if (blocked) title = 'Changes requested'
    else if (missing) {
        const reviewers = people(missing).slice(0, 175)
        title = `Waiting on human review from ${reviewers} (${missing.filled}/${missing.count})`
    } else if (rules.length) title = 'Passed; no approval needed'

    const details = []
    for (const rule of rules) {
        details.push(`- **${markdown(rule.purpose)}**`)
        for (const [condition, answer] of rule.results) {
            const model = answer.model ? ` (${markdown(answer.model)})` : ''
            const decision = markdown(condition) + model
            details.push(`  - ${decision} → **${markdown(answer.result)}**. ${markdown(answer.reason)}`)
        }
        if (!rule.seats.length) details.push('  - No approval required.')
        for (const set of rule.seats) {
            const changeRequest = set.blocked ? ' Changes requested.' : ''
            details.push(`  - Review from ${markdown(people(set))} (${set.filled}/${set.count}).${changeRequest}`)
        }
    }
    if (uncovered.length) {
        details.push('', 'No rule covers these changed files.', ...uncovered.map((file) => `- ${markdown(file)}`))
    }
    if (!details.length) details.push('There are no changed files that match the default branch policy.')
    let conclusion
    if (mode === 'observe' || !rules.length) conclusion = 'neutral'
    else if (!blocked && !missing) conclusion = 'success'
    return {
        check: checkPayload(mode, title, details.join('\n'), cacheText, conclusion),
        seats: mode === 'enforce' ? seats : undefined,
    }
}

function policyError(error, existing) {
    const cacheText = existing?.output?.text ?? ''
    return checkPayload(undefined, INVALID_POLICY_TITLE, markdown(error.message).slice(0, 65_000), cacheText, 'neutral')
}

async function loadClassifier(repo, ref, name) {
    const folder = `${CLASSIFIERS_DIR}/${name}`
    const [source, prompt] = await Promise.all([
        repo.readFile(`${folder}/def.yml`, ref),
        repo.readFile(`${folder}/prompt.md`, ref),
    ])
    if (source === undefined) throw new Error(`${folder}/def.yml is missing from the default branch.`)
    return parseClassifier(name, source, prompt)
}

function memoize(operation) {
    const values = new Map()
    return (...args) => {
        const key = JSON.stringify(args)
        if (!values.has(key)) values.set(key, operation(...args))
        return values.get(key)
    }
}

async function planCheck(repo, repository, pull, existing, classifier) {
    const ref = await repo.branchCommit(pull.base.repo?.default_branch)
    let source
    try {
        source = await repo.readFile(POLICY_FILE, ref)
    } catch (error) {
        if (!(error instanceof InvalidRepositoryFile)) throw error
        return { check: policyError(error, existing) }
    }
    if (source === undefined) {
        if (!existing) return
        const error = new Error(`${POLICY_FILE} is missing from the default branch.`)
        return { check: policyError(error, existing) }
    }
    let policy
    try {
        policy = parsePolicy(source)
    } catch (error) {
        return { check: policyError(error, existing) }
    }

    const fromFork = pull.head.repo === null || pull.head.repo.full_name !== pull.base.repo.full_name
    const files = await repo.listFiles(pull)
    const filenames = files.flatMap((file) =>
        file.previous_filename ? [file.previous_filename, file.filename] : [file.filename]
    )
    const uncovered = new Set(filenames)
    const applicable = []
    const classifierPaths = new Map()
    for (const rule of policy.rules) {
        const matched = filenames.filter((filename) => matchesPaths(filename, rule.paths))
        if (!matched.length) continue
        applicable.push(rule)
        for (const filename of matched) uncovered.delete(filename)
        const names = rule.overrides.map(({ name }) => name).filter(Boolean)
        for (const name of new Set(names)) {
            if (!classifierPaths.has(name)) classifierPaths.set(name, new Set())
            const paths = classifierPaths.get(name)
            for (const filename of matched) paths.add(filename)
        }
    }
    const context = fromFork ? undefined : classifier(repository, existing)
    const definitionFor = memoize((name) => loadClassifier(repo, ref, name))
    const classify = memoize(async (name) => {
        const definition = await definitionFor(name)
        const paths = classifierPaths.get(name)
        const input = files.filter(
            ({ filename, previous_filename }) => paths.has(filename) || paths.has(previous_filename)
        )
        return context.classify(definition, input)
    })
    const classifyOverride = async (name, expected) => {
        if (fromFork) return { result: 'error', reason: FORK_REASON }
        try {
            const definition = await definitionFor(name)
            if (expected !== 'error' && !definition.values.includes(expected))
                throw new Error(`Classifier ${name} has no output value "${expected}".`)
        } catch (error) {
            return { result: 'error', reason: error.message }
        }
        return classify(name)
    }
    const rules = []
    for (const rule of applicable) rules.push(await resolveRule(rule, classifyOverride, fromFork))

    if (rules.some((rule) => rule.seats.length)) {
        const candidates = reviewCandidates(pull.user, await repo.listReviews(pull.number))
        const canWrite = memoize(repo.canWrite)
        for (const rule of rules)
            rule.seats = await Promise.all(rule.seats.map((set) => countSeats(set, candidates, canWrite)))
    }
    return reviewPlan(
        policy.mode,
        rules,
        filenames.filter((name) => uncovered.has(name)),
        context?.cacheText() ?? ''
    )
}

function pullIsOpen(pull) {
    return pull?.state === 'open' && pull.draft === false
}

async function requestReviews(repo, pull, seats) {
    const requested = new Set(pull.requested_reviewers.map(({ login }) => login.toLowerCase()))
    const author = pull.user?.login?.toLowerCase()
    const people = new Set()
    for (const { filled, count, blocked, from, approvers } of seats) {
        if (filled >= count || blocked) continue
        for (const person of from) {
            const login = person.toLowerCase()
            if (login !== author && !requested.has(login) && !approvers.includes(login)) people.add(login)
        }
    }
    if (people.size) await repo.requestPeople(pull.number, [...people])
}

export async function evaluatePull(repo, repository, number, classifier) {
    const pull = await repo.getPull(number)
    if (!pullIsOpen(pull)) return
    const sha = pull.head.sha
    const existing = await repo.findCheck(sha)
    const plan = await planCheck(repo, repository, pull, existing, classifier)
    if (!plan) return
    const current = await repo.getPull(number)
    if (!pullIsOpen(current) || current.head.sha !== sha || current.base.ref !== pull.base.ref) return
    await repo.writeCheck(sha, existing, plan.check)
    if (plan.seats) await requestReviews(repo, current, plan.seats)
}
