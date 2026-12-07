const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'fly-io.md'),
    'utf8'
)

// Mirrors FLY_IO_ENDPOINTS in products/warehouse_sources/sources/fly_io/settings.py in PostHog/posthog.
// The generated <SourceTables /> catalog lists these, so the doc must not keep a partial manual list.
const TABLES = [
    'apps',
    'machines',
    'volumes',
    'regions',
    'machine_events',
    'machine_versions',
    'volume_snapshots',
    'postgres_clusters',
    'postgres_databases',
]

test('Fly.io doc renders the generated table catalog', () => {
    assert.ok(DOC.includes('<SourceTables />'))
})

test('Fly.io doc has no manual "Available tables" section', () => {
    assert.doesNotMatch(DOC, /^##\s+Available tables/im)
})

test('Fly.io doc has no manual table rows that can drift from the connector', () => {
    const rows = DOC.split('\n').filter((line) => /^\|\s*`[a-z_]+`\s*\|/.test(line))
    const listed = rows.map((line) => line.match(/`([a-z_]+)`/)[1])
    const missing = TABLES.filter((table) => !listed.includes(table))
    assert.ok(rows.length === 0 || missing.length === 0, `manual table list misses: ${missing.join(', ')}`)
})

test('Fly.io doc keeps the full-refresh explanation', () => {
    assert.match(DOC, /all tables use \*\*full refresh\*\*/i)
})

test('Fly.io doc keeps the secret redaction note', () => {
    assert.match(DOC, /secret-bearing fields[^.]*excluded/i)
})
