const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'crunchbase.md'),
    'utf8'
)

const INTRO = DOC.split('\n\n')
    .find((p) => p.startsWith('The Crunchbase connector'))
    .toLowerCase()
const AVAILABLE_TABLES = DOC.split('## Available tables')[1].split('\n## ')[0]

// Mirrors CRUNCHBASE_ENDPOINTS in products/warehouse_sources/sources/crunchbase/settings.py
// in PostHog/posthog.
const TABLES = [
    'organizations',
    'people',
    'funding_rounds',
    'acquisitions',
    'investments',
    'ipos',
    'funds',
    'jobs',
    'categories',
    'category_groups',
    'locations',
    'ownerships',
    'degrees',
    'press_references',
    'addresses',
    'principals',
    'events',
    'event_appearances',
]

for (const table of TABLES) {
    test(`Crunchbase "Available tables" lists \`${table}\``, () => {
        assert.match(AVAILABLE_TABLES, new RegExp(`^\\| \`${table}\` +\\|`, 'm'), `missing \`${table}\``)
    })

    test(`Crunchbase intro mentions ${table.replace(/_/g, ' ')}`, () => {
        assert.ok(INTRO.includes(table.replace(/_/g, ' ')), `intro does not mention ${table}`)
    })
}
