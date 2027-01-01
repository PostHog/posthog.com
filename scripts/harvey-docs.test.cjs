const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'harvey.md'),
    'utf8'
)

// Mirrors HARVEY_ENDPOINTS in products/warehouse_sources/sources/harvey/settings.py and
// get_schemas in source.py in PostHog/posthog-private.
const CURSOR_TABLES = {
    audit_logs: { modes: 'Append only', field: 'timestamp' },
    usage_history: { modes: 'Incremental and append', field: 'utc_time' },
    query_history: { modes: 'Incremental and append', field: 'utc_time' },
}

const FULL_REFRESH_TABLES = [
    'client_matters',
    'vault_projects',
    'vault_recycle_bin',
    'vault_project_users',
    'vault_project_files',
    'vault_project_metadata',
    'review_tables',
    'review_table_rows',
]

test('Harvey doc does not claim every table is full refresh', () => {
    assert.doesNotMatch(DOC, /all (?:harvey )?tables (?:are|use)[^.]*full refresh/i)
})

for (const [table, { modes, field }] of Object.entries(CURSOR_TABLES)) {
    test(`Harvey doc lists \`${table}\` as ${modes.toLowerCase()} on \`${field}\``, () => {
        const row = new RegExp(`^\\|\\s*\`${table}\`\\s*\\|\\s*${modes}\\s*\\|\\s*\`${field}\`\\s*\\|$`, 'm')
        assert.match(DOC, row)
    })
}

test('Harvey doc states the one-year limit for the history tables', () => {
    assert.match(DOC, /`usage_history` and `query_history` gets only the last year/)
})

test('Harvey doc lists the full refresh tables', () => {
    const sentence = DOC.split('\n').find((line) => /use full refresh/.test(line)) || ''
    for (const table of FULL_REFRESH_TABLES) {
        assert.ok(sentence.includes(`\`${table}\``), `missing \`${table}\` in the full refresh sentence`)
    }
})
