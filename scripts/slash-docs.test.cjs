const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'slash.md'),
    'utf8'
)

// Mirrors ENDPOINTS and INCREMENTAL_FIELDS in products/warehouse_sources/sources/slash/settings.py in PostHog/posthog-private.
const TABLES = {
    accounts: 'Full refresh',
    transactions: 'Incremental',
    cards: 'Full refresh',
    invoices: 'Full refresh',
    invoice_series: 'Full refresh',
    expense_reports: 'Full refresh',
    contacts: 'Full refresh',
    virtual_accounts: 'Full refresh',
    card_groups: 'Full refresh',
    customers: 'Full refresh',
    account_balances: 'Full refresh',
    cardholders: 'Full refresh',
    legal_entities: 'Full refresh',
}

const availableTables = () => {
    const start = DOC.indexOf('## Available tables')
    assert.notEqual(start, -1, 'missing "## Available tables" section')
    const rest = DOC.slice(start + 1)
    const end = rest.search(/\n## /)
    return end === -1 ? rest : rest.slice(0, end)
}

const rows = () =>
    availableTables()
        .split('\n')
        .map((line) => line.match(/^\|\s*`([a-z_]+)`\s*\|.*\|\s*([^|]+?)\s*\|$/))
        .filter(Boolean)
        .map(([, table, method]) => [table, method])

test('Slash doc keeps the generated table catalog', () => {
    assert.match(DOC, /<SourceTables \/>/)
})

test('Slash doc lists only connector tables', () => {
    const extra = rows()
        .map(([table]) => table)
        .filter((table) => !(table in TABLES))
    assert.deepEqual(extra, [])
})

for (const [table, method] of Object.entries(TABLES)) {
    test(`Slash doc lists \`${table}\` as ${method.toLowerCase()}`, () => {
        const row = rows().find(([name]) => name === table)
        assert.ok(row, `missing \`${table}\` row`)
        assert.equal(row[1], method)
    })
}

test('Slash doc says account balances are synced for each account', () => {
    assert.match(availableTables(), /`account_balances`[^\n]*each account/)
})
