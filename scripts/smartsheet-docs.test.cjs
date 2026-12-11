const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'smartsheet.md'),
    'utf8'
)

// Mirrors SMARTSHEET_ENDPOINTS in products/warehouse_sources/sources/smartsheet/settings.py in PostHog/posthog.
const INCREMENTAL_TABLES = ['sheet_rows', 'events']

const FULL_REFRESH_TABLES = [
    'sheets',
    'reports',
    'workspaces',
    'users',
    'contacts',
    'templates',
    'report_columns',
    'report_scope',
    'sheet_columns',
    'groups',
    'group_members',
    'sheet_shares',
    'report_shares',
    'workspace_shares',
    'sheet_discussions',
    'sheet_attachments',
]

const tableRow = (table) => DOC.split('\n').find((line) => line.startsWith(`| \`${table}\``))

for (const [tables, method] of [
    [INCREMENTAL_TABLES, 'Incremental'],
    [FULL_REFRESH_TABLES, 'Full refresh'],
]) {
    for (const table of tables) {
        test(`Smartsheet doc lists \`${table}\` as ${method}`, () => {
            const row = tableRow(table)
            assert.ok(row, `missing \`${table}\` in the available tables list`)
            assert.match(row, new RegExp(`\\|\\s*${method}\\s*\\|\\s*$`))
        })
    }
}
