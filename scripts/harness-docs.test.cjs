const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'harness.md'),
    'utf8'
)

// Mirrors ENDPOINTS in products/warehouse_sources/sources/harness/settings.py in PostHog/posthog.
const PROJECT_TABLES = [
    'pipelines',
    'executions',
    'services',
    'environments',
    'infrastructures',
    'user_groups',
    'approval_instances',
    'execution_notes',
    'execution_annotations',
]

// Endpoints with `scope="account"` that read the whole account, so the token needs account-level view permission.
const ACCOUNT_TABLES = ['organizations', 'projects', 'license_usage']

for (const table of [...PROJECT_TABLES, ...ACCOUNT_TABLES]) {
    test(`Harness doc lists the \`${table}\` table`, () => {
        assert.match(DOC, new RegExp(`^\\| \`${table}\` +\\|`, 'm'), `missing \`${table}\` row`)
    })
}

test('Harness doc tells users to grant account-level view permission', () => {
    const prerequisites = DOC.split('## Prerequisites')[1].split('## Adding a data source')[0]
    assert.match(prerequisites, /view permission[^.]*in your account/i)
    for (const table of ACCOUNT_TABLES) {
        assert.ok(prerequisites.includes(`\`${table}\``), `prerequisites do not name \`${table}\``)
    }
})

test('Harness doc says `license_usage` is not selected by default', () => {
    assert.match(DOC, /`license_usage`[^.]*not selected by default/i)
})
