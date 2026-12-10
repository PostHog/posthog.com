const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'circleci-insights.md'),
    'utf8'
)

// Mirrors CIRCLECI_INSIGHTS_ENDPOINTS and INCREMENTAL_FIELDS in
// products/warehouse_sources/sources/circleci_insights/settings.py in PostHog/posthog-private.
const INCREMENTAL_TABLES = {
    workflow_runs: 'created_at',
    job_timeseries: 'timestamp',
}

const FULL_REFRESH_TABLES = [
    'workflow_metrics',
    'workflow_summary',
    'job_metrics',
    'flaky_tests',
    'workflow_test_metrics',
    'branches',
    'project_summary',
    'org_summary_metrics',
]

const syncModes = DOC.split('## Sync modes')[1].split('## Configuration')[0]
const fullRefreshParagraph = syncModes.split('\n').find((line) => /use full refresh/.test(line)) || ''

test('CircleCI Insights doc does not claim every table is full refresh', () => {
    assert.doesNotMatch(DOC, /all (?:circleci insights )?tables (?:are|use)[^.]*full refresh/i)
})

for (const [table, field] of Object.entries(INCREMENTAL_TABLES)) {
    test(`CircleCI Insights doc lists \`${table}\` as incremental on \`${field}\``, () => {
        const row = new RegExp(`^\\|\\s*\`${table}\`\\s*\\|\\s*\`${field}\`\\s*\\|$`, 'm')
        assert.match(syncModes, row)
    })

    test(`CircleCI Insights doc does not list \`${table}\` as full refresh`, () => {
        assert.ok(!fullRefreshParagraph.includes(`\`${table}\``))
    })
}

for (const table of FULL_REFRESH_TABLES) {
    test(`CircleCI Insights doc lists \`${table}\` as full refresh`, () => {
        assert.ok(fullRefreshParagraph.includes(`\`${table}\``), `\`${table}\` is not in the full refresh list`)
    })
}

test('CircleCI Insights doc keeps the generated table catalog', () => {
    assert.match(DOC, /<SourceTables \/>/)
})
