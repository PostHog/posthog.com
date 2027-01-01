const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'aws-security-hub.md'),
    'utf8'
)

// Mirrors INCREMENTAL_FIELDS in products/warehouse_sources/sources/aws_security_hub/settings.py
// in PostHog/posthog-private.
const INCREMENTAL_TABLES = {
    findings: 'updated_at',
    finding_history: 'update_time',
    findings_v2: 'modified_time',
}

test('AWS Security Hub doc does not claim only findings is incremental', () => {
    assert.doesNotMatch(DOC, /`findings` table supports incremental sync[^\n]*all other tables use full refresh/i)
})

for (const [table, cursor] of Object.entries(INCREMENTAL_TABLES)) {
    test(`AWS Security Hub doc names \`${table}\` as incremental on \`${cursor}\``, () => {
        const row = new RegExp(`\`${table}\`[^\\n]*\`${cursor}\``)
        assert.match(DOC, row)
    })
}
