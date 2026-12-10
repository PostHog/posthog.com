const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'aircall.md'),
    'utf8'
)

// Mirrors the AI Assist tables in products/warehouse_sources/sources/aircall/settings.py in PostHog/posthog.
// None of them has `incremental_fields`, so each one syncs with full refresh.
const AI_ASSIST_TABLES = ['call_predicted_csats', 'call_summaries', 'call_action_items']

const tableRow = (table) => DOC.split('\n').find((line) => line.startsWith(`| \`${table}\``))

for (const table of AI_ASSIST_TABLES) {
    test(`Aircall doc lists \`${table}\` as a full refresh table that needs AI Assist`, () => {
        const row = tableRow(table)
        assert.ok(row, `missing a table row for \`${table}\``)
        assert.match(row, /AI Assist add-on/)
        assert.match(row, /\| Full refresh \|\s*$/)
    })
}

test('Aircall doc overview names call action items', () => {
    const overview = DOC.split('## Adding a data source')[0]
    assert.match(overview, /call action items/)
})
