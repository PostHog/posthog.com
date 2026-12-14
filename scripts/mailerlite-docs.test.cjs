const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'mailerlite.md'),
    'utf8'
)

// Mirrors the webhook-eligible schemas in products/warehouse_sources/sources/mailerlite/settings.py in PostHog/posthog.
const WEBHOOK_TABLES = ['subscribers']

test('MailerLite doc keeps the generated table catalog', () => {
    assert.match(DOC, /<SourceTables \/>/)
})

test('MailerLite doc has no static table list that duplicates the generated catalog', () => {
    assert.doesNotMatch(DOC, /^\|\s*Table\s*\|/m)
    assert.doesNotMatch(DOC, /^## Available tables/m)
})

test('MailerLite doc does not say every table is full refresh only', () => {
    assert.doesNotMatch(DOC, /every table is full[- ]refresh only/i)
})

test('MailerLite doc says scheduled syncs are full refresh', () => {
    assert.match(DOC, /scheduled sync[^.]*\*\*full refresh\*\*/i)
})

for (const table of WEBHOOK_TABLES) {
    test(`MailerLite doc says \`${table}\` can sync by webhook`, () => {
        assert.match(DOC, new RegExp(`\`${table}\` table can also sync by \\*\\*webhook\\*\\*`))
    })
}
