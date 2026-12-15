const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'shortcut.md'),
    'utf8'
)

const section = (heading) => DOC.split(`## ${heading}`)[1].split('\n## ')[0]
const AVAILABLE_TABLES = section('Available tables')
const SYNC_LIMITATIONS = section('Sync limitations')

// Mirrors SHORTCUT_ENDPOINTS in products/warehouse_sources/sources/shortcut/settings.py in PostHog/posthog.
const FLAT_TABLES = [
    'members',
    'groups',
    'projects',
    'workflows',
    'epics',
    'epic_workflow',
    'iterations',
    'labels',
    'categories',
    'objectives',
    'custom_fields',
    'files',
    'linked_files',
    'repositories',
    'entity_templates',
    'documents',
]

// Child tables fetched with one request per parent row (fanout in settings.py).
const CHILD_TABLES = [
    ['story_history', 'stories'],
    ['story_comments', 'stories'],
    ['epic_comments', 'epics'],
    ['epic_health_history', 'epics'],
    ['key_results', 'objectives'],
]

for (const table of [...FLAT_TABLES, ...CHILD_TABLES.map(([t]) => t), 'stories']) {
    test(`Shortcut available tables lists \`${table}\``, () => {
        assert.match(AVAILABLE_TABLES, new RegExp(`^\\| \`${table}\` +\\|`, 'm'))
    })
}

test('Shortcut sync limitations do not say every other endpoint returns one response', () => {
    assert.doesNotMatch(SYNC_LIMITATIONS, /every other[^.]*single response/i)
})

test('Shortcut sync limitations keep the full refresh guidance', () => {
    assert.match(SYNC_LIMITATIONS, /`stories`[^.]*incremental/i)
    assert.match(SYNC_LIMITATIONS, /full refresh/i)
})

for (const [table, parent] of CHILD_TABLES) {
    test(`Shortcut sync limitations say \`${table}\` is requested per \`${parent}\` row`, () => {
        const sentence = SYNC_LIMITATIONS.split(/(?<=\.)\s/).find((s) => s.includes(`\`${table}\``))
        assert.ok(sentence, `no sentence names \`${table}\``)
        assert.ok(sentence.includes(`\`${parent}\``), `\`${table}\` sentence does not name \`${parent}\``)
    })
}
