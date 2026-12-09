const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'conekta.md'),
    'utf8'
)

// Mirrors CONEKTA_ENDPOINTS and MERGE_ONLY_ENDPOINTS in
// products/warehouse_sources/sources/conekta/settings.py in PostHog/posthog.
const INCREMENTAL_FIELDS = ['updated_at', 'created_at']

const FULL_REFRESH_TABLES = [
    'antifraud_blacklists',
    'antifraud_whitelists',
    'balance',
    'charges',
    'checkouts',
    'companies',
    'customers',
    'events',
    'payment_sources',
    'payout_orders',
    'plans',
    'subscriptions',
    'transactions',
    'transfers',
]

test('Conekta doc does not claim every table is full refresh', () => {
    assert.doesNotMatch(DOC, /all (?:conekta )?tables (?:are|use)[^.]*full refresh/i)
})

test('Conekta doc says `orders` supports incremental sync', () => {
    assert.match(DOC, /`orders`[^.]*incremental/i)
})

for (const field of INCREMENTAL_FIELDS) {
    test(`Conekta doc names the incremental field \`${field}\``, () => {
        assert.ok(DOC.includes(`\`${field}\``), `missing \`${field}\``)
    })
}

test('Conekta doc says `orders` has no append-only sync', () => {
    assert.match(DOC, /append-only sync is not available for `orders`/i)
})

for (const table of FULL_REFRESH_TABLES) {
    test(`Conekta doc lists \`${table}\` as full refresh`, () => {
        assert.ok(DOC.includes(`\`${table}\``), `missing \`${table}\``)
    })
}
