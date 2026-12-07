const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'deepgram.md'),
    'utf8'
)

// DEEPGRAM_ENDPOINTS in products/warehouse_sources/sources/deepgram/settings.py in PostHog/posthog
// has 12 tables (including purchases), so the doc must not name a shorter, hand-written list.

test('Deepgram doc does not limit the source to a hand-written list of data sets', () => {
    assert.doesNotMatch(DOC, /only reads [a-z ]+, [a-z ]+,/)
})

test('Deepgram doc points to the generated supported tables list', () => {
    assert.match(DOC, /\[Supported tables\]\(#supported-tables\)/)
    assert.match(DOC, /## Supported tables\s+<SourceTables \/>/)
})
