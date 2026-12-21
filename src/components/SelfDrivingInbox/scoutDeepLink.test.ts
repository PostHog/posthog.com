import assert from 'node:assert/strict'
import test from 'node:test'

import { buildScoutDeepLink } from './scoutDeepLink.ts'

const CREATE_SCOUT_PREFIX = 'https://app.posthog.com/inbox/config#createScout='

function decodePayload(link: string): Record<string, unknown> {
    assert.ok(link.startsWith(CREATE_SCOUT_PREFIX), `expected a create-scout link, got ${link}`)
    const encoded = link.slice(CREATE_SCOUT_PREFIX.length)
    return JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8'))
}

const costlyUsers = {
    name: 'signals-scout-ai-observability-costly-users',
    description: 'Finds costly users.',
    raw: '---\nname: signals-scout-ai-observability-costly-users\n---\n\n# Costly users – daily\n',
}

test("an app template link prefills the template's schedule, inbox output and tags", () => {
    const payload = decodePayload(
        buildScoutDeepLink({ ...costlyUsers, appTemplate: 'costly-users', tags: ['ai-observability'] })
    )

    assert.deepEqual(payload, {
        name: 'signals-scout-ai-observability-costly-users',
        description: 'Finds costly users.',
        body: '# Costly users – daily',
        config: {
            run_interval_minutes: 1440,
            run_cron_schedule: '0 9 * * *',
            emit: true,
            tags: ['ai-observability'],
        },
        source: 'pocket_guide',
    })
})

test("a guide's own scout link carries no config", () => {
    const payload = decodePayload(buildScoutDeepLink(costlyUsers))

    assert.equal('config' in payload, false)
})
