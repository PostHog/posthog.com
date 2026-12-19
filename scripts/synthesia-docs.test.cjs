const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'synthesia.md'),
    'utf8'
)

// Mirrors ENDPOINTS in products/warehouse_sources/sources/synthesia/settings.py in PostHog/posthog-private.
// None of them has `incremental_fields`, so each one syncs with full refresh.
const TABLES = ['videos', 'templates', 'webhooks', 'video_translations', 'credit_balance']

const tableRow = (table) => DOC.split('\n').find((line) => line.startsWith(`| \`${table}\``))

for (const table of TABLES) {
    test(`Synthesia doc lists \`${table}\` as a full refresh table`, () => {
        const row = tableRow(table)
        assert.ok(row, `missing a table row for \`${table}\``)
        assert.match(row, /\| Full refresh \|\s*$/)
    })
}
