const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC_PATH = path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'lexware-office.md')

const readDoc = () => {
    assert.ok(fs.existsSync(DOC_PATH), 'contents/docs/data-pipelines/sources/lexware-office.md is missing')
    return fs.readFileSync(DOC_PATH, 'utf8')
}

// Mirrors ENDPOINTS in products/warehouse_sources/sources/lexware_office/settings.py
// in PostHog/posthog-private. These tables fan out from the voucher list.
const DEPENDENT_TABLES = [
    'invoices',
    'credit_notes',
    'quotations',
    'delivery_notes',
    'order_confirmations',
    'down_payment_invoices',
    'vouchers',
    'payments',
]

test('Lexware Office doc exists at the path the source docsUrl redirects to', () => {
    readDoc()
})

test('Lexware Office doc renders the LexwareOffice source config', () => {
    assert.match(readDoc(), /^sourceId: LexwareOffice$/m)
})

test('Lexware Office doc renders the source tables and parameters', () => {
    const doc = readDoc()
    assert.match(doc, /<SourceTables \/>/)
    assert.match(doc, /<SourceParameters \/>/)
})

test('Lexware Office doc says the source is in beta', () => {
    assert.match(readDoc(), /Lexware Office source is in beta/)
})

test('Lexware Office doc links to the API key page', () => {
    assert.match(readDoc(), /\(https:\/\/app\.lexware\.de\/addons\/public-api\)/)
})

test('Lexware Office doc says every table is full refresh', () => {
    assert.match(readDoc(), /All Lexware Office tables are full refresh/)
})

for (const table of DEPENDENT_TABLES) {
    test(`Lexware Office doc lists \`${table}\` as a voucher list dependent table`, () => {
        const paragraph = readDoc()
            .split('\n')
            .find((line) => /depend on the voucher list/.test(line))
        assert.ok(paragraph, 'missing the voucher list dependency paragraph')
        assert.ok(paragraph.includes(`\`${table}\``), `missing \`${table}\``)
    })
}

test('Lexware Office doc documents the 10,000-record search limit', () => {
    assert.match(readDoc(), /maximum of 10,000 records/)
})
