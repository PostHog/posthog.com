const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'lightfield.md'),
    'utf8'
)

// Mirrors the `scopes` in LIGHTFIELD_ENDPOINTS in products/warehouse_sources/sources/lightfield/settings.py
// in PostHog/posthog-private.
const REQUIRED_SCOPES = [
    'accounts:read',
    'contacts:read',
    'opportunities:read',
    'meetings:read',
    'tasks:read',
    'notes:read',
    'lists:read',
    'members:read',
    'emails:read',
    'senders:read',
    'channels:read',
    'messages:read',
    'sequences:read',
]

const scopeSentence = DOC.match(/Grant the read scope for every table you plan to sync:[^.]*\./)

test('Lightfield doc has the API key scope list', () => {
    assert.ok(scopeSentence, 'missing the "Grant the read scope for every table" sentence')
})

for (const scope of REQUIRED_SCOPES) {
    test(`Lightfield doc tells users to grant \`${scope}\``, () => {
        assert.ok(scopeSentence[0].includes(`\`${scope}\``), `missing \`${scope}\``)
    })
}

for (const table of ['senders', 'channels']) {
    test(`Lightfield doc intro names the ${table} table`, () => {
        const intro = DOC.match(/The Lightfield connector syncs your CRM data[^\n]*/)
        assert.ok(intro && intro[0].includes(table), `intro does not name ${table}`)
    })
}
