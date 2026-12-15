const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'folk.md'),
    'utf8'
)

// Mirrors FOLK_ENDPOINTS in products/warehouse_sources/sources/folk/settings.py in PostHog/posthog.
// `interactions` has should_sync_default=False because it fans out per person and company.

test('Folk doc lists interactions among the synced data', () => {
    assert.match(DOC, /contacts, companies, groups, notes, tasks, reminders, and interactions/)
})

test('Folk doc says the interactions table is off by default', () => {
    assert.match(DOC, /`interactions` table is off by default/)
})

test('Folk doc keeps the full refresh statement', () => {
    assert.match(DOC, /All Folk tables are full refresh\./)
})
