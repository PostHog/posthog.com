const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC_PATH = path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'triple-whale.md')

// Mirrors ENDPOINTS and INCREMENTAL_FIELDS in products/warehouse_sources/sources/triple_whale/settings.py in
// PostHog/posthog-private. Every table is full refresh only.
const TABLES = [
    'orders_with_journeys',
    'summary_page',
    'orders',
    'ads',
    'customers',
    'products',
    'refunds',
    'subscriptions',
    'email_sms',
    'web_analytics',
]

// Tables with window="all" have no event_date filter, so each sync reads all rows.
const ALL_ROWS_TABLES = ['customers', 'products', 'subscriptions']

// Scopes from the endpoint config and the API key field caption.
const SCOPES = ['Pixel Attribution', 'Summary Page', 'Customer PII']

const readDoc = () => {
    assert.ok(fs.existsSync(DOC_PATH), 'missing contents/docs/data-pipelines/sources/triple-whale.md')
    return fs.readFileSync(DOC_PATH, 'utf8')
}

const section = (doc, heading) => {
    const start = doc.indexOf(heading)
    assert.notEqual(start, -1, `missing "${heading}" section`)
    const next = doc.slice(start + heading.length).search(/\n#{2,3} /)
    return next === -1 ? doc.slice(start) : doc.slice(start, start + heading.length + next)
}

test('Triple Whale doc exists and links to the TripleWhale source config', () => {
    const doc = readDoc()
    assert.match(doc, /^sourceId: TripleWhale$/m)
    assert.match(doc, /^title: Linking Triple Whale as a source$/m)
})

test('Triple Whale doc renders the generated parameters and table catalog', () => {
    const doc = readDoc()
    assert.match(doc, /<SourceParameters \/>/)
    assert.match(doc, /<SourceTables \/>/)
})

test('Triple Whale doc says the connector is in beta', () => {
    assert.match(readDoc(), /\bbeta\b/i)
})

for (const field of ['API key', 'Shop domain', 'Import start date']) {
    test(`Triple Whale doc describes the "${field}" field`, () => {
        assert.ok(section(readDoc(), '## Linking Triple Whale').includes(`**${field}**`), `missing **${field}**`)
    })
}

for (const scope of SCOPES) {
    test(`Triple Whale doc names the ${scope} scope`, () => {
        assert.ok(section(readDoc(), '## Creating a Triple Whale API key').includes(scope), `missing ${scope}`)
    })
}

for (const table of TABLES) {
    test(`Triple Whale doc lists \`${table}\` as full refresh`, () => {
        assert.ok(section(readDoc(), '## Sync behavior').includes(`\`${table}\``), `missing \`${table}\``)
    })
}

test('Triple Whale doc says no table syncs incrementally', () => {
    assert.match(section(readDoc(), '## Sync behavior'), /full refresh/i)
    assert.match(section(readDoc(), '## Sync behavior'), /no table supports incremental/i)
})

for (const table of ALL_ROWS_TABLES) {
    test(`Triple Whale doc says \`${table}\` ignores the import start date`, () => {
        const sync = section(readDoc(), '## Sync behavior')
        const line = sync.split('\n').find((l) => l.includes(`\`${table}\``) && /start date/i.test(l))
        assert.ok(line, `no line says \`${table}\` ignores the import start date`)
    })
}
