const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'airwallex.md'),
    'utf8'
)

// Mirrors AIRWALLEX_ENDPOINTS and INCREMENTAL_FIELDS in
// products/warehouse_sources/sources/airwallex/settings.py in PostHog/posthog.
const INCREMENTAL_TABLES = {
    FinancialTransactions: 'created_at',
    Deposits: 'created_at',
    PaymentIntents: 'created_at',
    PaymentAttempts: 'created_at',
    Refunds: 'created_at',
    Customers: 'created_at',
    Settlements: 'settled_at',
    Beneficiaries: 'created_at',
    Transfers: 'created_at',
    GlobalAccounts: 'created_at',
    Invoices: 'created_at',
    Subscriptions: 'created_at',
    BillingCustomers: 'created_at',
    PaymentDisputes: 'updated_at',
    CreditNotes: 'created_at',
    Conversions: 'created_at',
}

const FULL_REFRESH_TABLES = ['SubscriptionItems', 'InvoiceLineItems', 'Products', 'Prices']

test('Airwallex doc does not claim every table is full refresh', () => {
    assert.doesNotMatch(DOC, /all (?:airwallex )?tables (?:are|use)[^.]*full refresh/i)
})

for (const [table, field] of Object.entries(INCREMENTAL_TABLES)) {
    test(`Airwallex doc lists \`${table}\` as incremental on \`${field}\``, () => {
        const row = new RegExp(`^\\|\\s*\`${table}\`\\s*\\|\\s*\`${field}\`\\s*\\|$`, 'm')
        assert.match(DOC, row)
    })
}

test('Airwallex doc lists the full refresh tables', () => {
    const sentence = DOC.split('\n').find((line) => /use full refresh/.test(line)) || ''
    for (const table of FULL_REFRESH_TABLES) {
        assert.ok(sentence.includes(`\`${table}\``), `missing \`${table}\` in the full refresh sentence`)
    }
})
