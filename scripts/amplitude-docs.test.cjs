const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'amplitude.md'),
    'utf8'
)

// Mirrors AMPLITUDE_ENDPOINTS in products/warehouse_sources/sources/amplitude/settings.py in PostHog/posthog.
const TABLES = [
    { name: 'events', syncMethod: 'Incremental' },
    { name: 'cohorts', syncMethod: 'Full refresh' },
    { name: 'annotations', syncMethod: 'Full refresh' },
    { name: 'retention', syncMethod: 'Full refresh' },
    { name: 'composition', syncMethod: 'Full refresh' },
    { name: 'revenue_ltv', syncMethod: 'Full refresh' },
    { name: 'user_counts', syncMethod: 'Full refresh' },
    { name: 'average_session_length', syncMethod: 'Full refresh' },
    { name: 'lookup_tables', syncMethod: 'Full refresh' },
    { name: 'experiments', syncMethod: 'Full refresh', managementKey: true },
    { name: 'flags', syncMethod: 'Full refresh', managementKey: true },
    { name: 'deployments', syncMethod: 'Full refresh', managementKey: true },
    { name: 'holdouts', syncMethod: 'Full refresh', managementKey: true },
]

const tableRow = (name) => DOC.split('\n').find((line) => line.startsWith(`| \`${name}\``))

for (const { name, syncMethod, managementKey } of TABLES) {
    test(`Amplitude doc lists \`${name}\` with its sync method`, () => {
        const row = tableRow(name)
        assert.ok(row, `missing \`${name}\` in the Available tables list`)
        assert.match(row, new RegExp(`\\|\\s*${syncMethod}\\s*\\|\\s*$`))
    })

    test(`Amplitude doc ${managementKey ? 'says' : 'does not say'} \`${name}\` needs a Management API key`, () => {
        const mentionsKey = /Requires a Management API key/.test(tableRow(name) ?? '')
        assert.equal(mentionsKey, Boolean(managementKey))
    })
}

test('Amplitude doc intro names the active and new user, session length, and holdout tables', () => {
    const intro = DOC.split('## Adding a data source')[0]
    assert.match(intro, /active and new user/i)
    assert.match(intro, /session length/i)
    assert.match(intro, /holdout/i)
})

test('Amplitude doc says a Management API key syncs holdout groups', () => {
    for (const line of DOC.split('\n').filter((l) => !l.startsWith('|') && /flags, deployments/.test(l))) {
        assert.match(line, /holdout/i, `line does not mention holdouts: ${line}`)
    }
})
