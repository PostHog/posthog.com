const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'windmill.md'),
    'utf8'
)

// Mirrors WINDMILL_ENDPOINTS in products/warehouse_sources/sources/windmill/settings.py in PostHog/posthog-private.
const INCREMENTAL_FIELDS = ['created_at', 'started_at']

const syncModes = () => {
    const start = DOC.indexOf('## Sync modes')
    assert.notEqual(start, -1, 'missing "## Sync modes" section')
    const end = DOC.indexOf('\n## ', start + 1)
    return end === -1 ? DOC.slice(start) : DOC.slice(start, end)
}

test('Windmill doc keeps the generated table catalog', () => {
    assert.match(DOC, /<SourceTables \/>/)
})

test('Windmill doc does not say every table is full refresh', () => {
    assert.doesNotMatch(DOC, /all windmill tables (are|use) full refresh/i)
})

test('Windmill doc says `completed_jobs` supports incremental and append-only sync', () => {
    assert.match(syncModes(), /`completed_jobs`[^\n]*incremental and append-only sync/)
})

for (const field of INCREMENTAL_FIELDS) {
    test(`Windmill doc lists \`${field}\` as an incremental field`, () => {
        assert.ok(syncModes().includes(`\`${field}\``), `missing \`${field}\``)
    })
}

test('Windmill doc says the other tables use full refresh', () => {
    assert.match(syncModes(), /other Windmill tables use full refresh/)
})
