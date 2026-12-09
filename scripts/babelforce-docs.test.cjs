const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'babelforce.md'),
    'utf8'
)

// Mirrors products/warehouse_sources/sources/babelforce/settings.py in PostHog/posthog.
// These tables set `incremental_fields=DATE_CREATED_INCREMENTAL_FIELDS`; every other table is full refresh.
const INCREMENTAL_TABLES = [
    'calls',
    'inbound_call_reports',
    'outbound_call_reports',
    'dialer_call_reports',
    'audit_logs',
]

const syncModes = DOC.split('## Sync modes')[1].split('## Configuration')[0]
const incrementalSentence = syncModes.split('\n').find((line) => line.includes('support incremental syncs'))

for (const table of INCREMENTAL_TABLES) {
    test(`Babelforce doc lists \`${table}\` as an incremental table`, () => {
        assert.ok(incrementalSentence, 'missing the incremental sync sentence')
        assert.ok(incrementalSentence.includes(`\`${table}\``), `\`${table}\` is missing from: ${incrementalSentence}`)
    })
}

test('Babelforce doc names `dateCreated` as the incremental field', () => {
    assert.match(incrementalSentence, /`dateCreated`/)
})

test('Babelforce doc does not say every other table uses full refresh', () => {
    assert.doesNotMatch(syncModes, /All other tables/)
})
