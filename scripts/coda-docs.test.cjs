const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'coda.md'),
    'utf8'
)

// Mirrors CODA_ENDPOINTS in products/warehouse_sources/sources/coda/settings.py in PostHog/posthog.
// `pack_reviews` fans out over packs (/packs/{pack_id}/reviews) and keys on the API's own packId and packReviewId.

const tableRow = (name) => DOC.split('\n').find((line) => line.startsWith(`| \`${name}\``))

test('Coda doc lists the pack_reviews table', () => {
    assert.ok(tableRow('pack_reviews'), 'pack_reviews row is missing from the available tables')
})

test('Coda doc gives pack_reviews its composite primary keys', () => {
    assert.match(tableRow('pack_reviews') ?? '', /\|\s*`packId`, `packReviewId`\s*\|\s*$/)
})

test('Coda doc describes the pack-level fan-out of pack_reviews', () => {
    assert.match(DOC, /`pack_reviews` table fans out over Packs/)
})

test('Coda doc says only Packs the token can manage return reviews', () => {
    assert.match(DOC, /only Packs that your API token can manage return reviews/)
})

test('Coda doc keeps the existing table rows', () => {
    for (const name of ['docs', 'tables', 'rows']) {
        assert.ok(tableRow(name), `${name} row is missing from the available tables`)
    }
})
