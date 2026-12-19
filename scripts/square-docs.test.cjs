const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'square.md'),
    'utf8'
)

// Mirrors SQUARE_ENDPOINTS in products/warehouse_sources/sources/square/settings.py and the
// access token caption in square/source.py in PostHog/posthog-private.

const TABLES = [
    'payments',
    'refunds',
    'customers',
    'locations',
    'catalog',
    'orders',
    'inventory_counts',
    'inventory_changes',
    'payouts',
    'payout_entries',
    'invoices',
]

const PERMISSIONS = [
    'PAYMENTS_READ',
    'CUSTOMERS_READ',
    'MERCHANT_PROFILE_READ',
    'ITEMS_READ',
    'ORDERS_READ',
    'INVENTORY_READ',
    'PAYOUTS_READ',
    'INVOICES_READ',
]

const section = (heading) => {
    const start = DOC.indexOf(`## ${heading}`)
    assert.notEqual(start, -1, `"${heading}" section is missing`)
    const end = DOC.indexOf('\n## ', start + 1)
    return DOC.slice(start, end === -1 ? undefined : end)
}

test('Square doc intro names every table', () => {
    const intro = DOC.split('\n## ')[0]
    for (const name of [
        'payments',
        'refunds',
        'customers',
        'locations',
        'catalog',
        'orders',
        'inventory',
        'payouts',
        'invoices',
    ]) {
        assert.match(intro, new RegExp(`\\b${name}\\b`), `${name} is missing from the intro`)
    }
})

test('Square doc lists every read permission', () => {
    const setup = section('Adding a data source')
    for (const permission of PERMISSIONS) {
        assert.match(setup, new RegExp(`- \`${permission}\``), `${permission} is missing from the permissions`)
    }
})

test('Square doc says location-based tables also need MERCHANT_PROFILE_READ', () => {
    const line = section('Adding a data source')
        .split('\n')
        .find((l) => l.includes('`MERCHANT_PROFILE_READ`'))
    for (const name of ['orders', 'payouts', 'payout entries', 'invoices']) {
        assert.match(line ?? '', new RegExp(name), `MERCHANT_PROFILE_READ line does not mention ${name}`)
    }
})

test('Square doc gives every table a sync method', () => {
    const syncMethods = section('Sync methods')
    for (const name of TABLES) {
        assert.match(syncMethods, new RegExp(`\`${name}\``), `${name} has no sync method`)
    }
})

test('Square doc gives the incremental replication keys', () => {
    const syncMethods = section('Sync methods')
    assert.match(syncMethods, /`orders`[^\n]*`updated_at`/)
    assert.match(syncMethods, /`inventory_counts`[^\n]*`calculated_at`/)
    assert.match(syncMethods, /`inventory_changes`[^\n]*`created_at`/)
})

test('Square doc says orders does not support append-only syncs', () => {
    assert.match(section('Sync methods'), /`orders`[^\n]*append/i)
})

test('Square doc says payouts, payout_entries, and invoices are full refresh only', () => {
    const syncMethods = section('Sync methods')
    const fullRefresh = syncMethods
        .split('\n')
        .filter((l) => /full table refresh/.test(l))
        .join('\n')
    for (const name of ['payouts', 'payout_entries', 'invoices']) {
        assert.match(fullRefresh, new RegExp(`\`${name}\``), `${name} is not listed as full refresh`)
    }
})
