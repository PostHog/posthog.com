const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'gitguardian.md'),
    'utf8'
)

// Mirrors `required_scope` and `also_requires` in products/warehouse_sources/sources/gitguardian/settings.py
// in PostHog/posthog.
const TABLE_SCOPES = {
    secret_incidents: ['incidents:read'],
    secret_occurrences: ['incidents:read'],
    sources: ['sources:read'],
    honeytokens: ['honeytokens:read'],
    members: ['members:read'],
    teams: ['teams:read'],
    team_memberships: ['teams:read'],
    honeytoken_events: ['honeytokens:read'],
    secret_incident_activity_logs: ['incidents:read'],
    honeytoken_activity_logs: ['honeytokens:read'],
    secret_incident_notes: ['incidents:read'],
    secret_incident_leaks: ['incidents:read'],
    team_sources: ['teams:read', 'sources:read'],
    public_developers: ['public-perimeter:read'],
    secret_detectors: ['incidents:read'],
    custom_tags: ['custom_tags:read'],
    audit_logs: ['audit_logs:read'],
    public_secret_incidents: ['incidents:read'],
}

// Tables with `should_sync_default=False`.
const OFF_BY_DEFAULT_TABLES = [
    'secret_incident_activity_logs',
    'honeytoken_activity_logs',
    'secret_incident_notes',
    'secret_incident_leaks',
    'public_developers',
    'audit_logs',
    'public_secret_incidents',
]

const scopeRows = () => {
    const rows = {}
    for (const line of DOC.split('\n')) {
        const match = line.match(/^\|\s*`([a-z_-]+:read)`\s*\|(.*)\|\s*$/)
        if (match) {
            rows[match[1]] = [...match[2].matchAll(/`([a-z_]+)`/g)].map((m) => m[1])
        }
    }
    return rows
}

for (const [table, scopes] of Object.entries(TABLE_SCOPES)) {
    for (const scope of scopes) {
        test(`GitGuardian doc maps \`${table}\` to \`${scope}\``, () => {
            const rows = scopeRows()
            assert.ok(rows[scope], `no scope row for \`${scope}\``)
            assert.ok(rows[scope].includes(table), `\`${table}\` missing from the \`${scope}\` row`)
        })
    }
}

test('GitGuardian doc lists only known scopes', () => {
    const known = new Set(Object.values(TABLE_SCOPES).flat())
    assert.deepEqual(
        Object.keys(scopeRows()).filter((scope) => !known.has(scope)),
        []
    )
})

test('GitGuardian doc has no manual table list that can drift from the generated catalog', () => {
    assert.doesNotMatch(DOC, /^\|\s*Table\s*\|\s*Description\s*\|/m)
    assert.match(DOC, /<SourceTables \/>/)
})

test('GitGuardian doc keeps the incident lookback explanation', () => {
    assert.match(DOC, /7-day lookback window/)
})

test('GitGuardian doc names the Public Monitoring product', () => {
    assert.match(DOC, /Public Monitoring/)
})

for (const table of OFF_BY_DEFAULT_TABLES) {
    test(`GitGuardian doc says \`${table}\` is off by default`, () => {
        const section = DOC.split(/tables are off by default/i)[1] || ''
        assert.ok(section.split('\n## ')[0].includes(`\`${table}\``), `\`${table}\` not in the off-by-default list`)
    })
}
