const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'kestra.md'),
    'utf8'
)

// Mirrors KESTRA_ENDPOINTS and INCREMENTAL_FIELDS in
// products/warehouse_sources/sources/kestra/settings.py in PostHog/posthog.
// `namespaces` and `concurrency_limits` have no incremental field, so they are full refresh only.
const SYNC_MODES = {
    executions: 'Incremental or full refresh',
    task_runs: 'Incremental or full refresh',
    execution_metrics: 'Incremental or full refresh',
    flows: 'Full refresh',
    flow_revisions: 'Full refresh',
    triggers: 'Full refresh',
    logs: 'Incremental or full refresh',
    task_outputs: 'Incremental or full refresh',
    daily_execution_statistics: 'Incremental (merge on `start_date`)',
    namespaces: 'Full refresh',
    concurrency_limits: 'Full refresh',
}

const syncModesSection = DOC.split('## Sync modes')[1].split('\n## ')[0]
const tableRows = Object.fromEntries(
    [...syncModesSection.matchAll(/^\|\s*`(\w+)`\s*\|\s*(.+?)\s*\|$/gm)].map(([, table, modes]) => [table, modes])
)

test('Kestra sync modes table lists every table with its supported modes', () => {
    assert.deepEqual(tableRows, SYNC_MODES)
})

test('Kestra doc intro mentions namespaces and concurrency limits', () => {
    assert.match(DOC, /namespaces, and concurrency limits/)
})
