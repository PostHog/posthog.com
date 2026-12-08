const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'lightspeed-retail.md'),
    'utf8'
)

// Mirrors LIGHTSPEED_RETAIL_ENDPOINTS and INCREMENTAL_FIELDS in
// products/warehouse_sources/sources/lightspeed_retail/settings.py in PostHog/posthog.
// Endpoints with `incremental_fields=[]` are full refresh only.
const INCREMENTAL = 'Incremental, append, or full refresh'
const FULL_REFRESH = 'Full refresh'
const SYNC_MODES = {
    sales: INCREMENTAL,
    customers: INCREMENTAL,
    products: INCREMENTAL,
    inventory: INCREMENTAL,
    outlets: INCREMENTAL,
    registers: INCREMENTAL,
    users: INCREMENTAL,
    taxes: INCREMENTAL,
    consignments: INCREMENTAL,
    consignment_products: FULL_REFRESH,
    suppliers: INCREMENTAL,
    payment_types: INCREMENTAL,
    product_categories: FULL_REFRESH,
    stock_adjustments: INCREMENTAL,
    promotions: FULL_REFRESH,
    promo_codes: FULL_REFRESH,
    gift_cards: FULL_REFRESH,
    gift_card_transactions: FULL_REFRESH,
    brands: INCREMENTAL,
    customer_groups: INCREMENTAL,
    shifts: INCREMENTAL,
    store_credits: FULL_REFRESH,
    store_credit_transactions: FULL_REFRESH,
    tags: INCREMENTAL,
    price_book_products: INCREMENTAL,
    purchase_orders: INCREMENTAL,
    purchase_order_line_items: FULL_REFRESH,
    purchase_order_deliveries: FULL_REFRESH,
}

const section = (heading) => (DOC.split(`\n${heading}\n`)[1] || '').split('\n## ')[0]
const tableRows = (text) =>
    Object.fromEntries(
        [...text.matchAll(/^\|\s*`(\w+)`\s*\|\s*(.+?)\s*\|$/gm)].map(([, table, modes]) => [table, modes])
    )

test('Lightspeed Retail sync modes table lists every table with its supported modes', () => {
    assert.deepEqual(tableRows(section('## Sync modes')), SYNC_MODES)
})

test('Lightspeed Retail doc does not claim every table syncs incrementally', () => {
    assert.doesNotMatch(DOC, /All tables support incremental sync/)
})

test('Lightspeed Retail doc says purchase order tables need API version 2026-07', () => {
    const text = section('## Sync modes')
    for (const table of ['purchase_orders', 'purchase_order_line_items', 'purchase_order_deliveries']) {
        assert.match(text, new RegExp(`\`${table}\``))
    }
    assert.match(text, /2026-07/)
    assert.match(text, /2\.0/)
    assert.match(text, /2026-01/)
})

test('Lightspeed Retail doc keeps the generated table catalog', () => {
    assert.match(DOC, /<SourceTables \/>/)
})
