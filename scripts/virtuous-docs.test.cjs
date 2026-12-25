const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'virtuous.md'),
    'utf8'
)

// Mirrors ENDPOINTS in products/warehouse_sources/sources/virtuous/settings.py in PostHog/posthog-private.
// Endpoints without supports_incremental=True only support full refresh.
const FULL_REFRESH_TABLES = [
    'gift_designations',
    'communications',
    'project_notes',
    'event_contacts',
    'volunteers',
    'volunteer_attendance',
    'tasks',
    'tags',
    'organization_groups',
    'segments',
]

const INCREMENTAL_TABLES = [
    'contacts',
    'contact_individuals',
    'contact_notes',
    'gifts',
    'gift_asks',
    'planned_gifts',
    'pledges',
    'recurring_gifts',
    'premiums',
    'campaigns',
    'projects',
    'events',
    'event_attendees',
    'volunteer_opportunities',
    'grants',
]

const tableRow = (name) => DOC.split('\n').find((line) => line.startsWith(`| \`${name}\``))

const fullRefreshList = () => {
    const section = DOC.split('The following tables only support full refresh:')[1] ?? ''
    return section
        .split('\n\n')[1]
        .split('\n')
        .map((line) => line.replace(/^- `(.+)`$/, '$1'))
}

test('Virtuous doc lists every full-refresh table in the sync modes section', () => {
    assert.deepEqual(fullRefreshList(), FULL_REFRESH_TABLES)
})

for (const name of FULL_REFRESH_TABLES) {
    test(`Virtuous doc marks ${name} as full refresh only`, () => {
        assert.match(tableRow(name) ?? '', /\|\s*❌\s*\|\s*$/, `${name} row is missing or not marked ❌`)
    })
}

for (const name of INCREMENTAL_TABLES) {
    test(`Virtuous doc marks ${name} as incremental`, () => {
        assert.match(tableRow(name) ?? '', /\|\s*✅\s*\|\s*$/, `${name} row is missing or not marked ✅`)
    })
}

test('Virtuous doc keeps the generated catalog, lookback, and pagination guidance', () => {
    assert.match(DOC, /<SourceTables \/>/)
    assert.match(DOC, /one-day lookback window/)
    assert.match(DOC, /If a single campaign has more communications than the sync's page limit, the sync fails/)
})
