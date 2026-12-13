const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'shortio.md'),
    'utf8'
)

// Mirrors SHORTIO_ENDPOINTS in products/warehouse_sources/sources/shortio/settings.py in PostHog/posthog.
// INCREMENTAL_FIELDS is empty, so each table syncs with full refresh.
const TABLES = [
    'domains',
    'links',
    'tags',
    'link_clicks',
    'last_clicks',
    'link_by_interval',
    'domain_by_interval',
    'domain_top',
    'link_top',
]

const tableRow = (table) => DOC.split('\n').find((line) => line.startsWith(`| \`${table}\``))

for (const table of TABLES) {
    test(`Short.io doc lists \`${table}\` as a full refresh table`, () => {
        const row = tableRow(table)
        assert.ok(row, `missing a table row for \`${table}\``)
        assert.match(row, /\| Full refresh \|\s*$/)
    })
}

test('Short.io doc describes `tags` as domain tags with link counts', () => {
    const row = tableRow('tags')
    assert.ok(row, 'missing a table row for `tags`')
    assert.match(row, /tags/i)
    assert.match(row, /number of links/)
})

test('Short.io doc overview names tags', () => {
    const overview = DOC.split('## Adding a data source')[0]
    assert.match(overview, /tags/)
})
