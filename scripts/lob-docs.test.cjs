const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC_PATH = path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'lob.md')

test('Lob source doc exists at /docs/cdp/sources/lob', () => {
    assert.ok(fs.existsSync(DOC_PATH), `missing ${DOC_PATH}`)
})

const DOC = fs.existsSync(DOC_PATH) ? fs.readFileSync(DOC_PATH, 'utf8') : ''
const section = (heading) => (DOC.includes(heading) ? DOC.split(heading)[1].split('\n## ')[0] : '')
const SYNC_MODES = section('## Sync modes')
const SETUP = section('## Adding a data source')
const bulletFor = (table) => SYNC_MODES.split('\n').find((l) => l.startsWith('- ') && l.includes(`\`${table}\``))

// Mirrors LOB_ENDPOINTS in products/warehouse_sources/sources/lob/settings.py in PostHog/posthog.
// The Lob source does not list its tables without credentials, so <SourceTables /> renders no table
// list and the doc must name every table itself.
const INCREMENTAL = ['letters', 'postcards', 'snap_packs', 'booklets', 'checks', 'self_mailers', 'billing_groups']
const FULL_REFRESH = [
    'addresses',
    'bank_accounts',
    'templates',
    'campaigns',
    'qr_code_analytics',
    'cards',
    'card_orders',
    'template_versions',
    'uploads',
    'links',
    'buckslips',
    'buckslip_orders',
    'informed_delivery_campaigns',
]
const OFF_BY_DEFAULT = ['buckslips', 'buckslip_orders', 'informed_delivery_campaigns']
const CHILD_TABLES = [
    ['card_orders', 'cards', 'card_id'],
    ['template_versions', 'templates', 'template_id'],
    ['buckslip_orders', 'buckslips', 'buckslip_id'],
]

test('Lob doc uses the Lob sourceId', () => {
    assert.match(DOC, /^sourceId: Lob$/m)
})

test('Lob doc names `date_created` as the incremental field', () => {
    assert.match(SYNC_MODES, /incremental[^.]*on the `date_created` field/i)
})

for (const table of INCREMENTAL) {
    test(`Lob doc lists \`${table}\` before the full refresh tables`, () => {
        const incrementalPart = SYNC_MODES.split(/full refresh only/i)[0]
        assert.ok(incrementalPart.includes(`\`${table}\``), `missing \`${table}\``)
    })
}

for (const table of FULL_REFRESH) {
    test(`Lob doc lists \`${table}\` as full refresh`, () => {
        const fullRefreshPart = SYNC_MODES.split(/full refresh only/i)[1] ?? ''
        assert.ok(fullRefreshPart.includes(`\`${table}\``), `missing \`${table}\``)
    })
}

for (const table of OFF_BY_DEFAULT) {
    test(`Lob doc says \`${table}\` is off by default`, () => {
        const offPart = SYNC_MODES.split(/off by default/i)[1] ?? ''
        assert.ok(offPart.includes(`\`${table}\``), `missing \`${table}\``)
    })
}

for (const [table, parent, column] of CHILD_TABLES) {
    test(`Lob doc says \`${table}\` comes from \`${parent}\` with a \`${column}\` column`, () => {
        const line = bulletFor(table)
        assert.ok(line && line.includes(`\`${parent}\``) && line.includes(`\`${column}\``), line)
    })
}

test('Lob doc names `resource_id` as the `qr_code_analytics` primary key', () => {
    assert.ok(bulletFor('qr_code_analytics')?.includes('`resource_id`'))
})

test('Lob setup section names the secret API key field', () => {
    assert.ok(SETUP.includes('**Secret API key**'))
})

test('Lob doc says publishable keys do not work and Test and Live data are separate', () => {
    assert.match(DOC, /publishable keys/i)
    assert.match(DOC, /`live_`/)
    assert.match(DOC, /`test_`/)
    assert.match(DOC, /Test and Live data separate/)
})
