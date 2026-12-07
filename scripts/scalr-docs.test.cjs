const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'scalr.md'),
    'utf8'
)

const SYNC_MODES = DOC.split('## Sync modes')[1].split('\n## ')[0]

// Mirrors ENDPOINTS and INCREMENTAL_FIELDS in products/warehouse_sources/sources/scalr/settings.py
// in PostHog/posthog. Only `workspaces` has an incremental field.
const TABLES = [
    'environments',
    'workspaces',
    'runs',
    'users',
    'plans',
    'cost_estimates',
    'policy_checks',
    'tags',
    'state_versions',
    'account_users',
    'resource_usages',
    'drifted_workspaces',
]

test('Scalr doc names the incremental field for `workspaces`', () => {
    assert.match(SYNC_MODES, /`workspaces`[^.]*incremental[^.]*`updated_at`/i)
})

for (const table of TABLES) {
    test(`Scalr sync modes section covers \`${table}\``, () => {
        assert.ok(SYNC_MODES.includes(`\`${table}\``), `missing \`${table}\``)
    })
}

for (const [table, parent] of [
    ['state_versions', 'workspaces'],
    ['drifted_workspaces', 'environments'],
]) {
    test(`Scalr doc says \`${table}\` depends on \`${parent}\``, () => {
        const sentence = SYNC_MODES.split(/(?<=\.)\s/).find((s) => s.includes(`\`${table}\``))
        assert.ok(sentence && sentence.includes(`\`${parent}\``), `\`${table}\` sentence does not name \`${parent}\``)
    })
}
