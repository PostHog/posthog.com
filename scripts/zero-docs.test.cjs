const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'zero.md'),
    'utf8'
)

// Mirrors ENDPOINT_CONFIGS in products/warehouse_sources/sources/zero/settings.py in PostHog/posthog-private.
const INCREMENTAL_FIELDS = ['updatedAt', 'createdAt']
const FULL_REFRESH_TABLES = ['workspaces']

const section = (heading) => {
    const start = DOC.indexOf(heading)
    assert.notEqual(start, -1, `missing "${heading}" section`)
    const next = DOC.slice(start + heading.length).search(/\n#{2,3} /)
    return next === -1 ? DOC.slice(start) : DOC.slice(start, start + heading.length + next)
}

test('Zero doc keeps the generated table catalog', () => {
    assert.match(DOC, /<SourceTables \/>/)
})

test('Zero doc does not say all tables are full refresh', () => {
    assert.doesNotMatch(DOC, /all zero tables are full refresh/i)
})

for (const table of FULL_REFRESH_TABLES) {
    test(`Zero doc lists \`${table}\` as full refresh only`, () => {
        assert.ok(section('### Full refresh only').includes(`\`${table}\``), `missing \`${table}\``)
    })
}

for (const field of INCREMENTAL_FIELDS) {
    test(`Zero doc lists \`${field}\` as an incremental field`, () => {
        assert.ok(section('### Incremental').includes(`\`${field}\``), `missing \`${field}\``)
    })
}

test('Zero doc says full refresh stays an option for incremental tables', () => {
    assert.match(section('### Incremental'), /full refresh/i)
})
