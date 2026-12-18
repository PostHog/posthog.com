const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'missive.md'),
    'utf8'
)

const AVAILABLE_TABLES = DOC.split('## Available tables')[1].split('\n## ')[0]
const FAN_OUT = DOC.split('### Fan-out tables')[1].split('\n## ')[0]

// Mirrors MISSIVE_ENDPOINTS in products/warehouse_sources/sources/missive/settings.py in PostHog/posthog.
// A table is incremental when its config sets `incremental_fields`.
const TABLES = {
    conversations: 'Incremental',
    messages: 'Incremental',
    comments: 'Incremental',
    posts: 'Incremental',
    drafts: 'Full refresh',
    tasks: 'Incremental',
    contacts: 'Incremental',
    contact_books: 'Full refresh',
    contact_groups: 'Full refresh',
    organizations: 'Full refresh',
    users: 'Full refresh',
    teams: 'Full refresh',
    shared_labels: 'Full refresh',
    responses: 'Full refresh',
}

// Endpoints with a `parent`, which send one request for each parent row.
const FAN_OUT_TABLES = ['messages', 'comments', 'posts', 'drafts', 'contacts', 'contact_groups']

for (const [table, syncMethod] of Object.entries(TABLES)) {
    test(`Missive available tables lists \`${table}\` as ${syncMethod}`, () => {
        const row = AVAILABLE_TABLES.split('\n').find((line) => line.startsWith(`| \`${table}\``))
        assert.ok(row, `missing a row for \`${table}\``)
        assert.equal(row.split('|').at(-2).trim(), syncMethod)
    })
}

for (const table of FAN_OUT_TABLES) {
    test(`Missive fan-out section names \`${table}\``, () => {
        assert.ok(FAN_OUT.includes(`\`${table}\``), `missing \`${table}\``)
    })
}
