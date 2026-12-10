const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'freshsales.md'),
    'utf8'
)

test('Freshsales doc has no manual table list that can drift from the generated catalog', () => {
    assert.doesNotMatch(DOC, /^## Available tables/m)
    assert.doesNotMatch(DOC, /^\|\s*`[a-z_]+`\s*\|/m)
})

test('Freshsales doc renders the generated table catalog', () => {
    assert.match(DOC, /^## Supported tables\s*\n[\s\S]*<SourceTables \/>/m)
})

test('Freshsales doc keeps the full refresh explanation', () => {
    assert.match(DOC, /full refresh[^.]*reload/i)
})

test('Freshsales doc says contact_activities is opt-in', () => {
    assert.match(DOC, /`contact_activities`[^.]*not synced by default[^.]*one request per contact/i)
})
