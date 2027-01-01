const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'unity-ads.md'),
    'utf8'
)

const section = (heading) => {
    const start = DOC.indexOf(`## ${heading}\n`)
    assert.notEqual(start, -1, `missing "## ${heading}" section`)
    const end = DOC.indexOf('\n## ', start + 1)
    return DOC.slice(start, end === -1 ? undefined : end)
}

// Mirrors MANAGEMENT_PRIMARY_KEYS in products/warehouse_sources/sources/unity_ads/settings.py
// in PostHog/posthog-private. These tables use full refresh and are off by default (SYNC_DEFAULTS).
const MANAGEMENT_TABLES = [
    'apps',
    'campaigns',
    'cpi_bids',
    'source_bids',
    'creatives',
    'creative_packs',
    'campaign_budgets',
    'assigned_creative_packs',
]

const tableRow = (table) => section('Available tables').match(new RegExp(`^\\| \`${table}\` +\\|.*$`, 'm'))

for (const table of MANAGEMENT_TABLES) {
    test(`Unity Ads doc lists \`${table}\` as off by default in the available tables`, () => {
        const row = tableRow(table)
        assert.ok(row, `missing \`${table}\` row`)
        assert.match(row[0], /\| No +\|$/)
    })

    test(`Unity Ads doc says \`${table}\` uses full refresh`, () => {
        const sentence = section('Sync modes')
            .split('\n')
            .find((line) => /use full refresh/.test(line))
        assert.ok(sentence?.includes(`\`${table}\``), `\`${table}\` is not in the full refresh sentence`)
    })

    test(`Unity Ads doc names the management role for \`${table}\``, () => {
        const line = section('Prerequisites')
            .split('\n')
            .find((l) => /Advertising Management API/.test(l))
        assert.ok(line?.includes(`\`${table}\``), `\`${table}\` is not in the management prerequisites`)
    })
}

test('Unity Ads doc keeps the generated supported tables catalog', () => {
    assert.match(section('Supported tables'), /<SourceTables \/>/)
})
