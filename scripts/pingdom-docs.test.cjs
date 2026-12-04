const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'pingdom.md'),
    'utf8'
)

// Mirrors PINGDOM_ENDPOINTS in products/warehouse_sources/sources/pingdom/settings.py in PostHog/posthog.
const INCREMENTAL_TABLES = {
    alerts: 'time',
    results: 'time',
    performance: 'starttime',
    analysis: 'timefirsttest',
    transaction_check_performance: 'from',
}

const FULL_REFRESH_TABLES = [
    'checks',
    'probes',
    'maintenance',
    'transaction_checks',
    'outages',
    'transaction_check_states',
]

const section = (heading) => {
    const start = DOC.indexOf(heading)
    assert.notEqual(start, -1, `missing "${heading}" section`)
    const next = DOC.slice(start + heading.length).search(/\n#{2,3} /)
    return next === -1 ? DOC.slice(start) : DOC.slice(start, start + heading.length + next)
}

test('Pingdom doc keeps the generated table catalog', () => {
    assert.match(DOC, /<SourceTables \/>/)
})

for (const [table, field] of Object.entries(INCREMENTAL_TABLES)) {
    test(`Pingdom doc lists \`${table}\` as incremental on \`${field}\``, () => {
        const row = new RegExp(`^\\|\\s*\`${table}\`\\s*\\|\\s*\`${field}\`\\s*\\|`, 'm')
        assert.match(section('### Incremental'), row)
    })
}

for (const table of FULL_REFRESH_TABLES) {
    test(`Pingdom doc lists \`${table}\` as full refresh only`, () => {
        assert.ok(section('### Full refresh only').includes(`\`${table}\``), `missing \`${table}\``)
    })
}

test('Pingdom doc says the transaction check reports use RFC 3339 times', () => {
    assert.match(DOC, /transaction check reports[^.]*RFC 3339/i)
})
