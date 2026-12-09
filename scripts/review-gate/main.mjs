import { readFileSync } from 'node:fs'
import { createClassifier } from './classifier.mjs'
import { evaluatePull } from './evaluate.mjs'
import { createRepository } from './github.mjs'

const GATEWAY_URL = 'https://ai-gateway.us.posthog.com'

async function pullNumber(event, repo) {
    const number = event.pull_request?.number ?? event.workflow_run?.pull_requests?.[0]?.number
    if (number) return number
    const headSha = event.workflow_run?.head_sha
    if (!headSha) return
    const pulls = await repo.listOpenPulls()
    return pulls.find(({ head }) => head.sha === headSha)?.number
}

async function pullNumbers(env, event, repo) {
    if (env.GITHUB_EVENT_NAME === 'workflow_dispatch') {
        const pulls = await repo.listOpenPulls()
        return pulls.filter(({ draft }) => !draft).map(({ number }) => number)
    }
    const number = await pullNumber(event, repo)
    return number ? [number] : []
}

async function run(env) {
    const repository = env.GITHUB_REPOSITORY
    const event = JSON.parse(readFileSync(env.GITHUB_EVENT_PATH, 'utf8'))
    const repo = createRepository(env.GITHUB_TOKEN, repository)
    const numbers = await pullNumbers(env, event, repo)
    if (!numbers.length) {
        console.log('No open pull request matches this event.')
        return
    }
    const classifier = createClassifier({
        url: GATEWAY_URL,
        apiKey: env.AI_GATEWAY_API_KEY?.trim(),
    })
    let failed = 0
    for (const number of numbers) {
        try {
            await evaluatePull(repo, repository, number, classifier)
            console.log(`Evaluated ${repository}#${number}.`)
        } catch (error) {
            failed++
            console.error(`${repository}#${number}: ${error.message}`)
        }
    }
    if (failed) process.exitCode = 1
}

run(process.env).catch((error) => {
    console.error(error.message)
    process.exitCode = 1
})
