const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'intercom.md'),
    'utf8'
)

// Mirrors INTERCOM_ENDPOINTS (api_versions) and INCREMENTAL_FIELDS in
// products/warehouse_sources/sources/intercom/settings.py in PostHog/posthog.
// The source supports API versions 2.13, 2.15, 2.16, and 2.17.
const INCREMENTAL_TABLES = {
    contacts: { field: 'updated_at', version: 'All' },
    conversations: { field: 'updated_at', version: 'All' },
    tickets: { field: 'updated_at', version: 'All' },
    activity_logs: { field: 'created_at', version: 'All' },
    conversation_parts: { field: 'updated_at', version: 'All', viaParent: true },
    conversation_handling_events: { field: 'timestamp', version: '2.15+', viaParent: true },
    macros: { field: 'updated_at', version: '2.16+' },
    conversation_hitl_events: { field: 'created_at', version: '2.17', viaParent: true },
}

const FULL_REFRESH_TABLES = {
    admins: 'All',
    teams: 'All',
    tags: 'All',
    segments: 'All',
    companies: 'All',
    company_segments: 'All',
    articles: 'All',
    company_attributes: 'All',
    contact_attributes: 'All',
    help_centers: 'All',
    collections: 'All',
    ticket_types: 'All',
    ticket_states: 'All',
    subscription_types: 'All',
    news_items: 'All',
    newsfeeds: 'All',
    contact_notes: 'All',
    calls: '2.15+',
    company_notes: '2.15+',
    brands: '2.15+',
    away_status_reasons: '2.15+',
    conversation_attributes: '2.16+',
    audiences: '2.16+',
    content_snippets: '2.16+',
    data_connectors: '2.16+',
    office_hours_schedules: '2.16+',
    office_hours_exceptions: '2.16+',
    contact_activities: '2.17',
    deleted_contacts: '2.17',
    folders: '2.17',
    dynamic_contents: '2.17',
}

const section = (heading) => {
    const start = DOC.indexOf(heading)
    assert.notEqual(start, -1, `missing "${heading}" section`)
    const next = DOC.slice(start + heading.length).search(/\n## /)
    return next === -1 ? DOC.slice(start) : DOC.slice(start, start + heading.length + next)
}

const rows = () => {
    const result = {}
    for (const line of section('## Available tables').split('\n')) {
        const cells = line.split('|').map((cell) => cell.trim())
        if (cells.length < 5 || !/^[a-z_]+$/.test(cells[1])) continue
        result[cells[1]] = { syncMode: cells[2], version: cells[3] }
    }
    return result
}

test('Intercom doc keeps the generated table catalog', () => {
    assert.match(DOC, /<SourceTables \/>/)
})

test('Intercom doc lists every connector table and nothing else', () => {
    const expected = [...Object.keys(INCREMENTAL_TABLES), ...Object.keys(FULL_REFRESH_TABLES)].sort()
    assert.deepEqual(Object.keys(rows()).sort(), expected)
})

for (const [table, { field, version, viaParent }] of Object.entries(INCREMENTAL_TABLES)) {
    test(`Intercom doc lists \`${table}\` as incremental on \`${field}\` for API ${version}`, () => {
        const row = rows()[table]
        assert.ok(row, `missing \`${table}\` row`)
        assert.match(row.syncMode, new RegExp(`^Incremental \\(\`${field}\``))
        assert.equal(/via parent `updated_at`/.test(row.syncMode), Boolean(viaParent))
        assert.equal(row.version, version)
    })

    test(`Intercom sync modes prose names \`${table}\` as incremental`, () => {
        const incremental = section('## Sync modes')
            .split('\n')
            .find((line) => line.startsWith('- **Incremental**'))
        assert.ok(incremental?.includes(table), `incremental list omits \`${table}\``)
    })
}

for (const [table, version] of Object.entries(FULL_REFRESH_TABLES)) {
    test(`Intercom doc lists \`${table}\` as full refresh for API ${version}`, () => {
        const row = rows()[table]
        assert.ok(row, `missing \`${table}\` row`)
        assert.equal(row.syncMode, 'Full refresh')
        assert.equal(row.version, version)
    })
}

test('Intercom doc says new sources use API version 2.17', () => {
    assert.match(section('## Available tables'), /New sources use API version 2\.17/)
})
