const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'easybill.md'),
    'utf8'
)

// Mirrors EASYBILL_ENDPOINTS in products/warehouse_sources/sources/easybill/settings.py in PostHog/posthog.
const INCREMENTAL_TABLES = ['documents']

const FULL_REFRESH_TABLES = [
    'document_payments',
    'incoming_documents',
    'customers',
    'positions',
    'projects',
    'customer_groups',
    'customer_contacts',
    'time_trackings',
    'tasks',
    'sepa_payments',
]

test('easybill doc does not claim every table is full refresh', () => {
    assert.doesNotMatch(DOC, /all (?:easybill )?tables (?:are|use)[^.]*full refresh/i)
})

test('easybill doc names the incremental field for documents', () => {
    assert.match(DOC, /`documents`[^.]*incremental[^.]*`edited_at`/i)
})

test('easybill doc keeps the generated table catalog', () => {
    assert.ok(DOC.includes('<SourceTables />'))
})

for (const table of [...INCREMENTAL_TABLES, ...FULL_REFRESH_TABLES]) {
    test(`easybill doc lists the sync method for \`${table}\``, () => {
        assert.ok(DOC.includes(`\`${table}\``), `missing \`${table}\``)
    })
}
