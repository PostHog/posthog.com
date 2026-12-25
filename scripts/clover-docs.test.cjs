const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'clover.md'),
    'utf8'
)

// Mirrors CLOVER_ENDPOINTS in products/warehouse_sources/sources/clover/settings.py in PostHog/posthog-private.
const TABLE_PERMISSIONS = {
    orders: 'Read orders',
    line_items: 'Read orders',
    payments: 'Read payments',
    refunds: 'Read payments',
    credit_refunds: 'Read payments',
    authorizations: 'Read payments',
    items: 'Read inventory',
    categories: 'Read inventory',
    modifier_groups: 'Read inventory',
    modifiers: 'Read inventory',
    discounts: 'Read inventory',
    tax_rates: 'Read inventory',
    item_stocks: 'Read inventory',
    tags: 'Read inventory',
    item_groups: 'Read inventory',
    attributes: 'Read inventory',
    options: 'Read inventory',
    order_fees: 'Read inventory',
    customers: 'Read customers',
    employees: 'Read employees',
    shifts: 'Read employees',
    tenders: 'Read merchant',
    cash_events: 'Read merchant',
    order_types: 'Read merchant',
}
const TABLES = Object.keys(TABLE_PERMISSIONS)

const permissionRows = Object.fromEntries(
    DOC.split('\n')
        .filter((line) => /^\|.*\|\s*Read \w+\s*\|$/.test(line))
        .map((line) => {
            const [tables, permission] = line
                .split('|')
                .slice(1, -1)
                .map((cell) => cell.trim())
            return [permission, tables]
        })
)

const tableList = DOC.slice(DOC.indexOf('The Clover source supports'), DOC.indexOf('A few things to note'))

test('Clover doc states the correct table count', () => {
    assert.match(DOC, new RegExp(`The Clover source supports ${TABLES.length} tables`))
})

test('Clover doc keeps the full refresh guidance', () => {
    assert.match(DOC, /All Clover tables use \*\*full refresh\*\* syncing/)
})

for (const [table, permission] of Object.entries(TABLE_PERMISSIONS)) {
    test(`Clover doc lists \`${table}\` under ${permission}`, () => {
        assert.ok(permissionRows[permission], `missing permission row "${permission}"`)
        assert.ok(permissionRows[permission].includes(`\`${table}\``), `\`${table}\` missing from "${permission}" row`)
    })

    test(`Clover doc table list includes \`${table}\``, () => {
        assert.ok(tableList.includes(`\`${table}\``), `missing \`${table}\``)
    })
}
