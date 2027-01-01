const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'partnerize.md'),
    'utf8'
)

const OVERVIEW = DOC.split('\n').find((line) => line.startsWith('The Partnerize connector syncs'))
const SYNC_MODES = DOC.split('## Sync modes')[1].split('\n## ')[0]

// Mirrors PARTNERIZE_ENDPOINTS in products/warehouse_sources/sources/partnerize/settings.py in PostHog/posthog-private.
const OVERVIEW_DATA = [
    'campaigns',
    'conversions',
    'conversion items',
    'clicks',
    'impressions',
    'creatives',
    'tracking links',
    'participations',
    'advertisers',
    'commissions',
    'voucher codes',
    'self-bills',
    'reference catalogs',
]

// Tables with `incremental_fields`, and the fields each one offers.
const INCREMENTAL_TABLES = {
    conversions: ['conversion_time', 'last_modified'],
    conversion_items: ['conversion_time', 'last_modified'],
    clicks: ['set_time'],
    impressions: ['date_time'],
}

test('Partnerize doc has an overview sentence', () => {
    assert.ok(OVERVIEW, 'missing overview sentence')
})

for (const data of OVERVIEW_DATA) {
    test(`Partnerize doc overview names ${data}`, () => {
        assert.match(OVERVIEW, new RegExp(`\\b${data}\\b`, 'i'))
    })
}

for (const [table, fields] of Object.entries(INCREMENTAL_TABLES)) {
    test(`Partnerize doc sync modes name \`${table}\` as incremental`, () => {
        assert.ok(SYNC_MODES.includes(`\`${table}\``), `missing \`${table}\``)
    })

    for (const field of fields) {
        test(`Partnerize doc sync modes name the \`${field}\` field for \`${table}\``, () => {
            assert.ok(SYNC_MODES.includes(`\`${field}\``), `missing \`${field}\``)
        })
    }
}
