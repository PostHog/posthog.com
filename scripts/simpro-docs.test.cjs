const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'simpro.md'),
    'utf8'
)

// Mirrors ENDPOINT_CONFIGS in products/warehouse_sources/sources/simpro/settings.py in PostHog/posthog.
const INCREMENTAL_TABLES = [
    'company_customers',
    'individual_customers',
    'sites',
    'contacts',
    'quotes',
    'leads',
    'invoices',
    'credit_notes',
    'employees',
    'schedules',
    'catalog_items',
    'vendors',
]

const FULL_REFRESH_TABLES = [
    'jobs',
    'customer_payments',
    'vendor_orders',
    'cost_centers',
    'project_status_codes',
    'payment_methods',
    'customer_assets',
    'job_notes',
    'customer_contracts',
    'vendor_receipts',
    'customer_tags',
    'project_tags',
]

const ARCHIVABLE_TABLES = [
    'company_customers',
    'individual_customers',
    'sites',
    'employees',
    'catalog_items',
    'vendors',
    'vendor_orders',
    'cost_centers',
    'customer_assets',
    'customer_contracts',
    'customer_tags',
    'project_tags',
]

// Returns the table names in the bullet list that follows the first line matching `intro`.
function listAfter(intro) {
    const lines = DOC.split('\n')
    const start = lines.findIndex((line) => intro.test(line))
    assert.notEqual(start, -1, `no line matches ${intro}`)
    const tables = []
    for (const line of lines.slice(start + 1)) {
        const item = line.match(/^- `([a-z_]+)`$/)
        if (item) {
            tables.push(item[1])
        } else if (tables.length > 0) {
            break
        }
    }
    return tables.sort()
}

test('Simpro doc does not claim most tables are incremental', () => {
    assert.doesNotMatch(DOC, /most simpro tables/i)
})

test('Simpro doc lists every incremental table', () => {
    assert.deepEqual(listAfter(/\*\*incremental\*\* sync/), [...INCREMENTAL_TABLES].sort())
})

test('Simpro doc lists every full table sync table', () => {
    assert.deepEqual(listAfter(/\*\*full table\*\* sync/), [...FULL_REFRESH_TABLES].sort())
})

test('Simpro doc lists every table that includes archived rows', () => {
    assert.deepEqual(listAfter(/tables include archived rows/), [...ARCHIVABLE_TABLES].sort())
})
