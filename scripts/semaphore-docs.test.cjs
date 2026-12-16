const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'semaphore.md'),
    'utf8'
)

// Mirrors ENDPOINTS, INCREMENTAL_FIELDS, and MERGE_ONLY in
// products/warehouse_sources/sources/semaphore/settings.py in PostHog/posthog-private.
const INCREMENTAL_TABLES = {
    workflows: 'created_at',
    flaky_test_history: 'date',
}

const FULL_REFRESH_TABLES = [
    'pipelines',
    'deployment_targets',
    'members',
    'project_members',
    'deployment_history',
    'flaky_tests',
    'flaky_test_disruptions',
]

const syncModes = DOC.split('## Sync modes')[1].split('## Configuration')[0]
const fullRefreshSentence = syncModes.split(/(?<=\.)\s+/).find((sentence) => /use full refresh/.test(sentence)) || ''

test('Semaphore doc does not claim all other tables use full refresh', () => {
    assert.doesNotMatch(syncModes, /all other tables use full refresh/i)
})

for (const [table, field] of Object.entries(INCREMENTAL_TABLES)) {
    test(`Semaphore doc lists \`${table}\` as incremental or full refresh`, () => {
        const row = new RegExp(`^\\|\\s*\`${table}\`\\s*\\|\\s*Incremental or full refresh\\s*\\|$`, 'm')
        assert.match(syncModes, row)
    })

    test(`Semaphore doc names \`${field}\` as the incremental field for \`${table}\``, () => {
        const sentence = new RegExp(`\`${table}\` table supports incremental sync using the \`${field}\``)
        assert.match(syncModes, sentence)
    })

    test(`Semaphore doc does not list \`${table}\` as full refresh only`, () => {
        assert.ok(!fullRefreshSentence.includes(`\`${table}\``))
    })
}

for (const table of FULL_REFRESH_TABLES) {
    test(`Semaphore doc lists \`${table}\` as full refresh`, () => {
        const row = new RegExp(`^\\|\\s*\`${table}\`\\s*\\|\\s*Full refresh\\s*\\|$`, 'm')
        assert.match(syncModes, row)
        assert.ok(fullRefreshSentence.includes(`\`${table}\``), `\`${table}\` is not in the full refresh sentence`)
    })
}

test('Semaphore doc says incremental syncs merge the last synced day again', () => {
    assert.match(syncModes, /reads the last synced day again and merges/)
})

test('Semaphore doc keeps the generated table catalog', () => {
    assert.match(DOC, /<SourceTables \/>/)
})
