const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'newsdata.md'),
    'utf8'
)

// Mirrors NEWSDATA_ENDPOINTS in products/warehouse_sources/sources/newsdata/settings.py in PostHog/posthog.
const ARTICLE_INCREMENTAL_TABLES = ['archive', 'crypto', 'market']
const COUNT_INCREMENTAL_TABLES = ['crypto_count', 'market_count']
const FULL_REFRESH_TABLES = ['latest', 'sources']

test('NewsData.io doc does not claim every table is full refresh', () => {
    assert.doesNotMatch(DOC, /all (?:newsdata\.io )?tables (?:are|use)[^.]*full refresh/i)
})

test('NewsData.io doc names the incremental field for article tables', () => {
    assert.match(DOC, /`archive`, `crypto`, and `market`[^.]*incremental[^.]*on `pubDate`/i)
})

test('NewsData.io doc names the incremental field for count tables', () => {
    assert.match(DOC, /`crypto_count` and `market_count`[\s\S]*?incremental sync on `dateTime`/i)
})

test('NewsData.io doc says count tables are off by default and need a paid plan', () => {
    assert.match(DOC, /off by default/i)
    assert.match(DOC, /paid NewsData\.io plan/i)
})

test('NewsData.io doc says latest and sources use full refresh', () => {
    assert.match(DOC, /`latest` and `sources` tables use full refresh/i)
})

for (const table of [...ARTICLE_INCREMENTAL_TABLES, ...COUNT_INCREMENTAL_TABLES, ...FULL_REFRESH_TABLES]) {
    test(`NewsData.io doc lists the sync method for \`${table}\``, () => {
        assert.ok(DOC.includes(`\`${table}\``), `missing \`${table}\``)
    })
}
