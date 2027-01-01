const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'promptwatch.md'),
    'utf8'
)

// Mirrors INCREMENTAL_FIELDS in products/warehouse_sources/sources/promptwatch/settings.py in PostHog/posthog-private.
const INCREMENTAL_FIELDS = {
    responses: 'createdAt',
    visitor_trends: 'date',
    events: 'date',
}

const syncModes = DOC.split('## Sync modes')[1].split('\n## ')[0]

for (const [table, field] of Object.entries(INCREMENTAL_FIELDS)) {
    test(`Promptwatch doc says ${table} syncs incrementally on ${field}`, () => {
        assert.match(syncModes, new RegExp(`\`${table}\` on the \`${field}\` field`))
    })
}

test('Promptwatch doc does not list incremental tables as full refresh', () => {
    const fullRefresh = syncModes.split('\n').filter((line) => /full refresh/i.test(line))
    assert.ok(fullRefresh.length > 0, 'sync modes section does not mention full refresh')
    for (const line of fullRefresh) {
        for (const table of Object.keys(INCREMENTAL_FIELDS)) {
            assert.ok(!line.includes(`\`${table}\``), `${table} is listed as full refresh: ${line}`)
        }
    }
})
