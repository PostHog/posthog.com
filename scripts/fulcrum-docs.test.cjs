const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'fulcrum.md'),
    'utf8'
)

// Mirrors FULCRUM_ENDPOINTS in products/warehouse_sources/sources/fulcrum/settings.py in PostHog/posthog.
const INCREMENTAL_TABLES = {
    records: 'updated_at',
    audit_logs: 'time',
}

const section = (heading) => {
    const start = DOC.indexOf(heading)
    assert.notEqual(start, -1, `missing "${heading}" section`)
    const next = DOC.slice(start + heading.length).search(/\n#{2,3} /)
    return next === -1 ? DOC.slice(start) : DOC.slice(start, start + heading.length + next)
}

test('Fulcrum doc keeps the generated table catalog', () => {
    assert.match(DOC, /<SourceTables \/>/)
})

for (const [table, field] of Object.entries(INCREMENTAL_TABLES)) {
    test(`Fulcrum doc lists \`${table}\` as incremental on \`${field}\``, () => {
        const line = new RegExp(`^- \`${table}\` syncs incrementally on \`${field}\``, 'm')
        assert.match(section('## Sync modes'), line)
    })
}

test('Fulcrum doc says the other tables use full refresh', () => {
    assert.match(section('## Sync modes'), /All other tables use full refresh/)
})
