import { matchesGlob } from 'node:path'
import { parseDocument } from 'yaml'

export const POLICY_FILE = '.github/approvals.yml'
export const FORK_REASON = 'This PR comes from a fork. Classifiers did not run.'

const FROM_FORK = 'pr/from_fork'
const word = /^[a-z0-9][a-z0-9_]*$/
const login = /^[a-z\d]+(?:-[a-z\d]+)*$/i
const reservedPeople = new Set(['humans', 'bots', 'everyone', 'nobody', 'pr/authors', 'pr/opened_by'])
const reservedValues = new Set(['true', 'false', 'error', 'incomplete', 'complete'])

function parse(source) {
    const document = parseDocument(source)
    const error = document.errors[0] ?? document.warnings[0]
    if (error) {
        const line = error.linePos?.[0]?.line
        throw new Error('Invalid YAML (' + error.code + ')' + (line ? ' at line ' + line : ''))
    }
    return document.toJS()
}

function requireValue(ok, message) {
    if (!ok) throw new Error(message)
}

function object(value, keys, path) {
    requireValue(value && Object.getPrototypeOf(value) === Object.prototype, `${path} must be a map`)
    for (const key of Object.keys(value)) {
        requireValue(keys.includes(key), `${path} has unknown key "${key}"`)
    }
    return value
}

function list(value, path, min, max = Infinity) {
    requireValue(
        Array.isArray(value) && value.length >= min && value.length <= max,
        `${path} must be a list with ${max === Infinity ? min + ' or more' : min + ' to ' + max} entries`
    )
    return value
}

function nonempty(value) {
    return typeof value === 'string' && value.trim().length > 0
}

function integer(value, min, max, path) {
    requireValue(
        Number.isInteger(value) && value >= min && value <= max,
        `${path} must be an integer from ${min} to ${max}`
    )
}

function verdict(value, path) {
    const { seats } = object(value, ['seats'], path)
    const seatsPath = `${path}.seats`
    if (typeof seats === 'number') {
        integer(seats, 0, 16, seatsPath)
        return seats === 0 ? [] : [{ count: seats, from: [] }]
    }
    return list(seats, seatsPath, 1, 8).map((entry, index) => {
        const setPath = `${seatsPath}[${index}]`
        const { count, from: names } = object(entry, ['count', 'from'], setPath)
        const from = typeof names === 'string' ? [names] : list(names, `${setPath}.from`, 1)
        integer(count, 1, 16, `${setPath}.count`)
        const validPerson = (person) =>
            typeof person === 'string' && !reservedPeople.has(person.toLowerCase()) && login.test(person)
        requireValue(from.every(validPerson), `${setPath}.from supports GitHub logins only`)
        return { count, from }
    })
}

function parseOverride(value, path) {
    const entry = object(value, ['if', 'verdict'], path)
    const expression = typeof entry.if === 'string' ? entry.if.trim() : ''
    if (expression === FROM_FORK) {
        return { fromFork: true, seats: verdict(entry.verdict, `${path}.verdict`) }
    }
    const condition = /^repo\/([a-z0-9][a-z0-9_]*)\s+(=|!=)\s+([a-z0-9][a-z0-9_]*)$/.exec(expression)
    requireValue(condition, `${path}.if must use "${FROM_FORK}", "repo/<name> = value" or "repo/<name> != value"`)
    const [, name, operator, expected] = condition
    requireValue(
        !reservedValues.has(expected) || (expected === 'error' && operator === '='),
        `${path}.if can only compare a missing result with "= error"`
    )
    return {
        name,
        operator,
        expected,
        seats: verdict(entry.verdict, `${path}.verdict`),
    }
}

export function parsePolicy(source) {
    const policy = object(parse(source), ['version', 'mode', 'rules'], 'Policy')
    const { version, mode = 'enforce', rules } = policy
    requireValue(version === 1, 'Policy version must be 1')
    requireValue(mode === 'observe' || mode === 'enforce', 'Policy mode must be observe or enforce')
    return {
        mode,
        rules: list(rules, 'Policy.rules', 1, 512).map((value, index) => {
            const path = `rules[${index}]`
            const rule = object(value, ['purpose', 'paths', 'verdict', 'override'], path)
            requireValue(nonempty(rule.purpose), `${path}.purpose must be text`)
            const paths = list(rule.paths, `${path}.paths`, 1, 256)
            requireValue(
                paths.every((pattern) => {
                    if (!nonempty(pattern)) return false
                    const glob = pattern.startsWith('!') ? pattern.slice(1) : pattern
                    return nonempty(glob) && !glob.startsWith('/') && !glob.split('/').includes('..')
                }),
                `${path}.paths must contain repository-relative globs`
            )
            requireValue(
                paths.some((pattern) => !pattern.startsWith('!')),
                `${path}.paths needs a positive glob`
            )
            const seats = verdict(rule.verdict, `${path}.verdict`)
            const overrides =
                rule.override === undefined
                    ? []
                    : list(rule.override, `${path}.override`, 1, 16).map((item, index) =>
                          parseOverride(item, `${path}.override[${index}]`)
                      )
            requireValue(
                overrides[0]?.fromFork || !overrides.some(({ name }) => name),
                `${path}.override must start with "${FROM_FORK}" when it uses a classifier`
            )
            return {
                purpose: rule.purpose,
                paths,
                seats,
                overrides,
            }
        }),
    }
}

export function matchesPaths(filename, paths) {
    const normalized = filename.replaceAll('.', '\0')
    const match = (pattern) => matchesGlob(filename, pattern) || matchesGlob(normalized, pattern.replaceAll('.', '\0'))
    return (
        paths.some((pattern) => !pattern.startsWith('!') && match(pattern)) &&
        !paths.some((pattern) => pattern.startsWith('!') && match(pattern.slice(1)))
    )
}

export function parseClassifier(name, source, promptFile) {
    const path = `Classifier ${name}`
    const definition = object(parse(source), ['version', 'description', 'model', 'prompt', 'outputs', 'budget'], path)
    const { version, description, model, outputs } = definition
    requireValue(version === 1, `${path} version must be 1`)
    requireValue(
        nonempty(description) && !/[\r\n]/.test(description) && description.length <= 1000,
        `${path}.description must be one line of up to 1,000 characters`
    )
    requireValue(
        typeof model === 'string' && /^[a-z\d][a-z\d._/:-]*$/i.test(model),
        `${path}.model must be an exact AI gateway model ID`
    )
    requireValue(
        !(definition.prompt !== undefined && promptFile !== undefined),
        `${path} must use either prompt or prompt.md`
    )
    const prompt = definition.prompt ?? promptFile
    requireValue(nonempty(prompt), `${path} needs a prompt or prompt.md`)

    const outputNames = Object.keys(outputs ?? {})
    requireValue(
        outputNames.length === 1 && word.test(outputNames[0]) && outputNames[0] !== 'severity',
        `${path}.outputs must have one named output`
    )
    object(outputs, outputNames, `${path}.outputs`)
    const output = object(
        outputs[outputNames[0]],
        ['type', 'values', 'description'],
        `${path}.outputs.${outputNames[0]}`
    )
    requireValue(output.type === 'criteria', `${path}.outputs supports the criteria type only`)
    requireValue(
        output.description === undefined || nonempty(output.description),
        `${path} output description must be text`
    )
    const values = list(output.values, `${path}.outputs values`, 1, 64)
    requireValue(
        new Set(values).size === values.length &&
            values.every((value) => typeof value === 'string' && word.test(value) && !reservedValues.has(value)),
        `${path}.outputs values must be unique, non-reserved words`
    )
    const { time = 60 } = object(definition.budget === undefined ? {} : definition.budget, ['time'], `${path}.budget`)
    integer(time, 1, 240, `${path}.budget.time`)
    return { name, model, prompt, values, time }
}

export async function resolveRule(rule, classify, fromFork = false) {
    const results = new Map()
    const { purpose, overrides } = rule
    for (const override of overrides) {
        const { name, operator, expected, seats } = override
        if (override.fromFork) {
            if (!fromFork) continue
            results.set(FROM_FORK, { result: 'true', reason: FORK_REASON })
            return { purpose, seats, results }
        }
        const answer = await classify(name, expected)
        results.set(`repo/${name}`, answer)
        if (answer.result === 'error' && expected !== 'error') break
        const equal = answer.result === expected
        if (operator === '=' ? equal : !equal) return { purpose, seats, results }
    }
    return { purpose, seats: rule.seats, results }
}
