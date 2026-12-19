const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'dovetail.md'),
    'utf8'
)

// Mirrors DOVETAIL_ENDPOINTS in products/warehouse_sources/sources/dovetail/settings.py in PostHog/posthog-private.
// Incremental tables are the ones with `incremental_fields`.
const INCREMENTAL_TABLES = ['Data', 'Docs', 'Highlights']

const FULL_REFRESH_TABLES = [
    'Projects',
    'ProjectTemplates',
    'Tags',
    'Contacts',
    'Users',
    'DocComments',
    'Channels',
    'ChannelThemes',
    'ChannelData',
    'Folders',
    'FolderContents',
    'Fields',
]

const tableRows = new Map(
    DOC.split('\n')
        .map((line) => line.match(/^\|\s*`(\w+)`\s*\|.*\|\s*([^|]+?)\s*\|\s*$/))
        .filter(Boolean)
        .map(([, table, syncMode]) => [table, syncMode])
)

test('Dovetail doc lists every connector table and no others', () => {
    assert.deepEqual([...tableRows.keys()].sort(), [...INCREMENTAL_TABLES, ...FULL_REFRESH_TABLES].sort())
})

for (const table of INCREMENTAL_TABLES) {
    test(`Dovetail doc lists \`${table}\` as incremental`, () => {
        assert.equal(tableRows.get(table), 'Incremental')
    })
}

for (const table of FULL_REFRESH_TABLES) {
    test(`Dovetail doc lists \`${table}\` as full refresh`, () => {
        assert.equal(tableRows.get(table), 'Full refresh')
    })
}
