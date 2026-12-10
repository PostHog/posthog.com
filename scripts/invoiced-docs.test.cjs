const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'invoiced.md'),
    'utf8'
)

// Mirrors INVOICED_ENDPOINTS in products/warehouse_sources/sources/invoiced/settings.py in PostHog/posthog.
const INCREMENTAL_TABLES = [
    'customers',
    'invoices',
    'payments',
    'credit_notes',
    'estimates',
    'subscriptions',
    'items',
    'plans',
    'coupons',
    'tax_rates',
]

const FULL_REFRESH_TABLES = [
    'tasks',
    'credit_balance_adjustments',
    'events',
    'notes',
    'contacts',
    'pending_line_items',
    'payment_plans',
]

const paragraphWith = (phrase) => DOC.split(/\n\s*\n/).find((p) => p.includes(phrase)) || ''

test('Invoiced doc does not claim every table is full refresh', () => {
    assert.doesNotMatch(DOC, /all (?:invoiced )?tables (?:are|use)[^.]*full refresh/i)
})

test('Invoiced doc keeps the generated table catalog', () => {
    assert.ok(DOC.includes('<SourceTables />'))
})

for (const table of INCREMENTAL_TABLES) {
    test(`Invoiced doc lists \`${table}\` as incremental on \`updated_at\``, () => {
        const paragraph = paragraphWith('incremental sync on `updated_at`')
        assert.ok(paragraph.includes(`\`${table}\``), `missing \`${table}\``)
    })
}

for (const table of FULL_REFRESH_TABLES) {
    test(`Invoiced doc lists \`${table}\` as full refresh only`, () => {
        const paragraph = paragraphWith('full refresh only')
        assert.ok(paragraph.includes(`\`${table}\``), `missing \`${table}\``)
    })
}
