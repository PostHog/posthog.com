const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'mailjet.md'),
    'utf8'
)

const AVAILABLE_TABLES = DOC.split('## Available tables')[1].split('\n## ')[0]

// Mirrors MAILJET_ENDPOINTS in products/warehouse_sources/sources/mailjet/settings.py in
// PostHog/posthog, plus the webhook-only `messageevent` table.
const TABLES = {
    contact: 'Full refresh',
    contactslist: 'Full refresh',
    listrecipient: 'Full refresh',
    campaign: 'Full refresh',
    campaigndraft: 'Full refresh',
    message: 'Full refresh',
    contactmetadata: 'Full refresh',
    template: 'Full refresh',
    contactdata: 'Full refresh',
    sender: 'Full refresh',
    listrecipientstatistics: 'Full refresh',
    messageinformation: 'Incremental',
    openinformation: 'Incremental',
    clickstatistics: 'Incremental',
    bouncestatistics: 'Incremental',
    statcounters: 'Incremental',
    messageevent: 'Webhook only',
}

const rows = Object.fromEntries(
    AVAILABLE_TABLES.split('\n')
        .map((line) => line.match(/^\|\s*`([a-z]+)`\s*\|.*\|\s*([^|]+?)\s*\|$/))
        .filter(Boolean)
        .map(([, table, syncMethod]) => [table, syncMethod])
)

test('Mailjet available tables list has one row per connector table', () => {
    assert.deepEqual(Object.keys(rows).sort(), Object.keys(TABLES).sort())
})

for (const [table, syncMethod] of Object.entries(TABLES)) {
    test(`Mailjet doc lists \`${table}\` as ${syncMethod}`, () => {
        assert.equal(rows[table], syncMethod)
    })
}

test('Mailjet doc says `sender` keeps deleted senders', () => {
    const row = AVAILABLE_TABLES.split('\n').find((line) => line.startsWith('| `sender`'))
    assert.match(row, /deleted/i)
})
