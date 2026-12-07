const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'streamelements.md'),
    'utf8'
)

// Mirrors STREAMELEMENTS_ENDPOINTS in products/warehouse_sources/sources/streamelements/settings.py in PostHog/posthog.
// `contest_history` and `chat_stats` have no incremental fields, so they are full refresh only.

test('StreamElements doc lists contest history and chat statistics among the synced data', () => {
    assert.match(DOC, /song request history, contest history, chat statistics, session totals/)
})

test('StreamElements doc says contest history and chat statistics are full refresh only', () => {
    assert.match(
        DOC,
        /song request history, contest history, chat statistics, and session data are snapshots, so they are full refresh only/
    )
})

test('StreamElements doc keeps the OAuth2 token scopes', () => {
    assert.match(DOC, /`channel:read`, `tips:read`, `activities:read`, `loyalty:read` and `store:read` scopes/)
})
