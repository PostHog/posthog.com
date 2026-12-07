const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'vwo.md'),
    'utf8'
)

// Mirrors ENDPOINTS in products/warehouse_sources/sources/vwo/settings.py in PostHog/posthog.
// No VWO endpoint has incremental fields, so every table is full refresh.
const TABLES = [
    'accounts',
    'campaigns',
    'campaign_sections',
    'custom_widgets',
    'feature_flags',
    'feature_flag_rules',
    'goals',
    'metric_reports',
    'projects',
    'variations',
    'websites',
]

for (const table of TABLES) {
    test(`VWO doc lists \`${table}\` as a full refresh table`, () => {
        const row = DOC.split('\n').find((line) => line.startsWith(`| \`${table}\``))
        assert.ok(row, `missing table row for \`${table}\``)
        assert.match(row, /\|\s*Full refresh\s*\|\s*$/)
    })
}
