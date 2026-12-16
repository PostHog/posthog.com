const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC_PATH = path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'coupa.md')
const DOC = fs.readFileSync(DOC_PATH, 'utf8')

// Mirrors COUPA_ENDPOINTS in products/warehouse_sources/sources/coupa/settings.py in PostHog/posthog.
// Each table mints a token with only its own scope, so the doc must name the scope for every table.
const TABLE_SCOPES = [
    ['Invoices', 'core.invoice.read'],
    ['Purchase orders', 'core.purchase_order.read'],
    ['Purchase order lines', 'core.purchase_order.read'],
    ['Requisitions', 'core.requisition.read'],
    ['Suppliers', 'core.supplier.read'],
    ['Contracts', 'core.contract.read'],
    ['Expense reports', 'core.expense.read'],
    ['Expense lines', 'core.expense.read'],
    ['Users', 'core.user.read'],
    ['Approvals', 'core.approval.read'],
    ['Accounts', 'core.accounting.read'],
    ['Account types', 'core.accounting.read'],
    ['Commodities', 'core.common.read'],
    ['Departments', 'core.common.read'],
    ['Receiving transactions', 'core.inventory.receiving.read'],
    ['Items', 'core.item.read'],
    ['Supplier items', 'core.item.read'],
    ['Purchase order changes', 'core.purchase_order.read'],
    ['Coupa Pay payments', 'core.pay.payments.read'],
    ['Coupa Pay statements', 'core.pay.statements.read'],
]

const scopeRows = new Map(
    DOC.split('\n')
        .filter((line) => line.startsWith('|') && line.includes('`'))
        .map((line) => {
            const cells = line.split('|').map((cell) => cell.trim())
            return [cells[1], cells[2]]
        })
)

for (const [table, scope] of TABLE_SCOPES) {
    test(`Coupa doc gives \`${scope}\` as the scope for ${table}`, () => {
        assert.equal(scopeRows.get(table), `\`${scope}\``)
    })
}

test('Coupa scope table has no rows for tables the source does not sync', () => {
    const expected = new Set(TABLE_SCOPES.map(([table]) => table))
    assert.deepEqual(
        [...scopeRows.keys()].filter((table) => !expected.has(table)),
        []
    )
})

test('Coupa doc keeps the generated <SourceTables /> catalog', () => {
    assert.match(DOC, /^sourceId: Coupa$/m)
    assert.ok(DOC.includes('<SourceTables />'))
})
