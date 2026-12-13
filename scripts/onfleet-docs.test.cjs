const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'onfleet.md'),
    'utf8'
)

// Mirrors ONFLEET_ENDPOINTS in products/warehouse_sources/sources/onfleet/settings.py in PostHog/posthog-private.
// Only these tables have `incremental_fields`; every other table syncs with full refresh.
const INCREMENTAL_TABLES = { tasks: 'timeCreated', route_plans: 'timeCreated' }

const syncModes = DOC.split('## Sync modes')[1].split('\n## ')[0]

test('Onfleet doc does not say that all tables are full refresh', () => {
    assert.doesNotMatch(syncModes, /All Onfleet tables are full refresh/)
})

for (const [table, field] of Object.entries(INCREMENTAL_TABLES)) {
    test(`Onfleet doc lists \`${table}\` as incremental on \`${field}\``, () => {
        const row = syncModes.split('\n').find((line) => line.startsWith(`| \`${table}\``))
        assert.ok(row, `missing a sync mode row for \`${table}\``)
        assert.match(row, new RegExp(`\\| \`${field}\`\\s*\\|\\s*$`))
    })
}

test('Onfleet doc says the other tables are full refresh', () => {
    assert.match(syncModes, /All other Onfleet tables are full refresh/)
})
