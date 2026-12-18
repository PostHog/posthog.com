const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC_PATH = path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'scarf.md')

test('Scarf source doc exists at the docsUrl route /docs/cdp/sources/scarf', () => {
    assert.ok(fs.existsSync(DOC_PATH), `missing ${DOC_PATH}`)
})

const DOC = fs.existsSync(DOC_PATH) ? fs.readFileSync(DOC_PATH, 'utf8') : ''
const SYNC_MODES = DOC.includes('## Sync modes') ? DOC.split('## Sync modes')[1].split('\n## ')[0] : ''
const SETUP = DOC.includes('## Adding a data source') ? DOC.split('## Adding a data source')[1].split('\n## ')[0] : ''

// Mirrors ENDPOINTS and INCREMENTAL_FIELDS in products/warehouse_sources/sources/scarf/settings.py
// in PostHog/posthog. Daily event tables use `time`, windowed tables use `date`.
const TABLES = {
    packages: null,
    tracking_pixels: null,
    collections: null,
    organization_members: null,
    package_domains: null,
    package_routes: null,
    package_events: 'time',
    tracking_pixel_events: 'time',
    company_rollup: null,
    company_package_rollup: 'date',
    company_pixel_rollup: 'date',
    daily_aggregates: 'date',
}

test('Scarf doc uses the Scarf sourceId', () => {
    assert.match(DOC, /^sourceId: Scarf$/m)
})

for (const [table, field] of Object.entries(TABLES)) {
    test(`Scarf sync modes section covers \`${table}\``, () => {
        assert.ok(SYNC_MODES.includes(`\`${table}\``), `missing \`${table}\``)
    })
    if (field) {
        test(`Scarf doc names \`${field}\` as the incremental field for \`${table}\``, () => {
            const line = SYNC_MODES.split('\n').find((l) => l.includes(`\`${table}\``))
            assert.ok(line && /incremental/i.test(line) && line.includes(`\`${field}\``), line)
        })
    }
}

for (const [table, parent] of [
    ['package_domains', 'packages'],
    ['package_routes', 'packages'],
]) {
    test(`Scarf doc says \`${table}\` depends on \`${parent}\``, () => {
        const line = SYNC_MODES.split('\n').find((l) => l.includes(`\`${table}\``) && l.startsWith('- '))
        assert.ok(line && line.includes(`\`${parent}\``), line)
    })
}

for (const field of ['API token', 'User or organization name', 'Days of event history to import first']) {
    test(`Scarf setup section names the \`${field}\` field`, () => {
        assert.ok(SETUP.includes(`**${field}**`), `missing ${field}`)
    })
}

test('Scarf doc states the 31-day default backfill', () => {
    assert.match(SETUP, /default is 31 days/)
})

test('Scarf doc states the Basic or Premium plan requirement for exports', () => {
    assert.match(DOC, /\*\*Basic\*\* or \*\*Premium\*\* plan/)
})
