const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'octolens.md'),
    'utf8'
)

// Mirrors the agency endpoints in products/warehouse_sources/sources/octolens/settings.py in PostHog/posthog.
// These routes answer only for an agency master API key.
const AGENCY_TABLES = ['agency_workspaces', 'agency_workspace_members']

test('Octolens doc does not claim a read key is enough for every table', () => {
    assert.doesNotMatch(DOC, /`read` scope is enough for every table(?! except the agency tables)/i)
})

test('Octolens doc keeps the read scope guidance', () => {
    assert.match(DOC, /`read` scope/)
})

test('Octolens doc explains the agency master API key requirement', () => {
    assert.match(DOC, /agency master API key/i)
})

for (const table of AGENCY_TABLES) {
    test(`Octolens doc names \`${table}\` as an agency table`, () => {
        assert.ok(DOC.includes(`\`${table}\``), `missing \`${table}\``)
    })
}
