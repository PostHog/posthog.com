const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'fullstory.md'),
    'utf8'
)

// Mirrors ENDPOINTS in products/warehouse_sources/sources/fullstory/settings.py in PostHog/posthog.
const TABLES = ['users', 'segments', 'sessions', 'events', 'datasets']

test('Fullstory doc does not claim session and event data is unsupported', () => {
    assert.doesNotMatch(DOC, /aren't supported yet/i)
    assert.doesNotMatch(DOC, /only available through async Data Export/i)
})

test('Fullstory doc has no manual table list that can drift from the connector', () => {
    assert.doesNotMatch(DOC, /^\|\s*Table\s*\|/m)
    assert.match(DOC, /<SourceTables \/>/)
})

for (const table of TABLES) {
    test(`Fullstory doc names the \`${table}\` table`, () => {
        assert.ok(DOC.includes(`\`${table}\``), `missing \`${table}\``)
    })
}

test('Fullstory doc says sessions sync for identified users only', () => {
    assert.match(DOC, /`sessions`[^.]*identified users/i)
})

test('Fullstory doc gives the events sync method and initial lookback', () => {
    assert.match(DOC, /append[- ]only[^.]*`EventStart`/i)
    assert.match(DOC, /90 days/)
})

test('Fullstory doc gives the permissions for sessions and events', () => {
    assert.match(DOC, /Admin[^.]*Architect/)
    assert.match(DOC, /Segment Export/)
})
