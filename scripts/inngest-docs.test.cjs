const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'inngest.md'),
    'utf8'
)

// Mirrors INNGEST_ENDPOINTS in products/warehouse_sources/sources/inngest/settings.py and the
// append_only / merge_only sets in source.py in PostHog/posthog-private.
const SYNCED_TABLES = [
    { table: 'events', field: 'received_at', mode: 'Append only' },
    { table: 'function_runs', field: 'event_received_at', mode: 'Incremental' },
    { table: 'runs', field: 'queuedAt', mode: 'Incremental' },
    { table: 'run_traces', field: 'run_queued_at', mode: 'Incremental' },
]

const FULL_REFRESH_TABLES = [
    'apps',
    'functions',
    'cancellations',
    'environments',
    'webhooks',
    'event_keys',
    'signing_keys',
    'session_keys',
    'sessions',
    'session_runs',
    'experiments',
    'experiment_variants',
]

const OPT_IN_TABLES = ['run_traces', 'session_runs']

const syncModes = () => {
    const start = DOC.indexOf('## Sync modes')
    assert.notEqual(start, -1, 'missing "## Sync modes" section')
    const end = DOC.indexOf('\n## ', start + 1)
    return end === -1 ? DOC.slice(start) : DOC.slice(start, end)
}

test('Inngest doc keeps the generated table catalog', () => {
    assert.match(DOC, /<SourceTables \/>/)
})

test('Inngest doc does not say every table is full refresh', () => {
    assert.doesNotMatch(DOC, /all inngest tables are full refresh/i)
})

for (const { table, field, mode } of SYNCED_TABLES) {
    test(`Inngest doc lists \`${table}\` as ${mode.toLowerCase()} on \`${field}\``, () => {
        const row = new RegExp(`^\\|\\s*\`${table}\`\\s*\\|\\s*${mode}\\s*\\|\\s*\`${field}\`\\s*\\|`, 'm')
        assert.match(syncModes(), row)
    })
}

for (const table of FULL_REFRESH_TABLES) {
    test(`Inngest doc lists \`${table}\` as full refresh`, () => {
        const fullRefresh = syncModes()
            .split('\n\n')
            .find((paragraph) => /use full refresh/i.test(paragraph))
        assert.ok(fullRefresh, 'missing the full refresh paragraph')
        assert.ok(fullRefresh.includes(`\`${table}\``), `missing \`${table}\``)
    })
}

for (const table of OPT_IN_TABLES) {
    test(`Inngest doc says \`${table}\` is off by default`, () => {
        assert.match(syncModes(), new RegExp(`\`${table}\`[^.]*off by default`))
    })
}

test('Inngest doc says the run tables re-read the last hour', () => {
    assert.match(syncModes(), /re-reads? the last hour/i)
})
