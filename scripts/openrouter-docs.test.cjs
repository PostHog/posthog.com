const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'openrouter.md'),
    'utf8'
)

// Mirrors OPENROUTER_ENDPOINTS in products/warehouse_sources/sources/openrouter/settings.py in PostHog/posthog.
const INCREMENTAL_TABLES = ['activity', 'daily_model_rankings']

const FULL_REFRESH_TABLES = [
    'models',
    'providers',
    'api_keys',
    'credits',
    'organization_members',
    'workspaces',
    'workspace_members',
    'end_users',
    'batches',
    'model_endpoints',
    'task_classifications',
    'session_costs',
    'benchmarks',
    'app_rankings',
]

const syncModes = () => {
    const start = DOC.indexOf('## Sync modes')
    assert.notEqual(start, -1, 'missing "## Sync modes" section')
    const end = DOC.indexOf('\n## ', start + 1)
    return end === -1 ? DOC.slice(start) : DOC.slice(start, end)
}

const fullRefreshList = () => {
    const match = syncModes().match(/All other tables \(([^)]*)\) sync as full refresh/)
    assert.ok(match, 'missing the full-refresh sentence')
    return match[1].match(/`[^`]+`/g).map((name) => name.slice(1, -1))
}

test('OpenRouter doc keeps the generated table catalog', () => {
    assert.match(DOC, /<SourceTables \/>/)
})

for (const table of INCREMENTAL_TABLES) {
    test(`OpenRouter doc says \`${table}\` syncs incrementally by date`, () => {
        assert.match(syncModes(), new RegExp(`\`${table}\` table (also )?syncs incrementally by date`))
    })

    test(`OpenRouter doc does not list \`${table}\` as full refresh`, () => {
        assert.ok(!fullRefreshList().includes(table))
    })
}

test('OpenRouter doc lists every other table as full refresh', () => {
    assert.deepEqual([...fullRefreshList()].sort(), [...FULL_REFRESH_TABLES].sort())
})

test('OpenRouter doc describes the daily_model_rankings date window', () => {
    assert.match(syncModes(), /January 1, 2025, in 30-day windows/)
})
