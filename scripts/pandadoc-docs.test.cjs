const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'pandadoc.md'),
    'utf8'
)

// Mirrors PANDADOC_ENDPOINTS in products/warehouse_sources/sources/pandadoc/settings.py in PostHog/posthog-private.
// Only `documents` has incremental fields. Every other table is full refresh.
const TABLES = {
    documents: 'Incremental',
    templates: 'Full refresh',
    forms: 'Full refresh',
    contacts: 'Full refresh',
    members: 'Full refresh',
    document_folders: 'Full refresh',
    template_folders: 'Full refresh',
    content_library_items: 'Full refresh',
    workspaces: 'Full refresh',
    users: 'Full refresh',
    product_catalog_items: 'Full refresh',
    document_audit_trail: 'Full refresh',
    document_fields: 'Full refresh',
    document_linked_objects: 'Full refresh',
    document_details: 'Full refresh',
    document_sections: 'Full refresh',
    document_attachments: 'Full refresh',
    notarization_requests: 'Full refresh',
}

const tableRows = DOC.split('\n').filter((line) => /^\| `[a-z_]+`/.test(line))
const tableRow = (name) => tableRows.find((line) => line.startsWith(`| \`${name}\``))

for (const [name, syncMethod] of Object.entries(TABLES)) {
    test(`PandaDoc doc lists ${name} as ${syncMethod}`, () => {
        const row = tableRow(name)
        assert.ok(row, `${name} row is missing from the available tables`)
        assert.match(row, new RegExp(`\\|\\s*${syncMethod}\\s*\\|\\s*$`))
    })
}

test('PandaDoc doc lists no tables that the connector does not define', () => {
    const listed = tableRows.map((line) => line.match(/^\| `([a-z_]+)`/)[1])
    assert.deepEqual(listed.sort(), Object.keys(TABLES).sort())
})

test('PandaDoc doc keeps the incremental cursor fields of documents', () => {
    assert.match(DOC, /`documents` table supports `date_modified` and `date_created` as incremental cursor fields/)
})

test('PandaDoc doc keeps the organization admin key note', () => {
    assert.match(DOC, /`workspaces` and `users` tables require an organization admin API key/)
})

test('PandaDoc doc says notarization_requests needs the Notary add-on', () => {
    assert.match(DOC, /`notarization_requests` table requires the PandaDoc Notary add-on/)
})
