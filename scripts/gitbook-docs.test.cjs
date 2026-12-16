const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'gitbook.md'),
    'utf8'
)

// Mirrors the tables with `incremental_fields` in products/warehouse_sources/sources/gitbook/settings.py
// in PostHog/posthog.
const INCREMENTAL_TABLES = [
    ['site_answers', 'createdAt'],
    ['site_findings', 'updatedAt'],
]

test('GitBook doc does not claim every table is full refresh', () => {
    assert.doesNotMatch(DOC, /all (?:gitbook )?tables (?:are|use)[^.]*full refresh/i)
})

for (const [table, field] of INCREMENTAL_TABLES) {
    test(`GitBook doc says ${table} syncs incrementally on ${field}`, () => {
        assert.match(DOC, new RegExp(`\`${table}\` syncs incrementally on \`${field}\``))
    })
}

test('GitBook doc says site_spaces is full refresh', () => {
    assert.match(DOC, /including `site_spaces`, are full refresh/)
})

test('GitBook doc overview mentions site findings and site spaces', () => {
    assert.match(DOC, /The GitBook connector syncs [^.]*site findings, site spaces/)
})
