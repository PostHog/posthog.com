const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'okta.md'),
    'utf8'
)

// Mirrors OKTA_ENDPOINTS in products/warehouse_sources/sources/okta/settings.py in PostHog/posthog-private.
// Only the endpoints with `incremental_fields` sync incrementally; the rest are full refresh only.
const INCREMENTAL_TABLES = ['users', 'groups', 'logs']
const FULL_REFRESH_TABLES = [
    'applications',
    'group_rules',
    'user_types',
    'group_members',
    'application_users',
    'application_groups',
    'user_factors',
    'policies',
    'policy_rules',
    'devices',
    'device_users',
    'custom_roles',
    'user_role_assignments',
    'group_role_assignments',
    'identity_providers',
    'identity_provider_users',
    'authenticators',
    'authenticator_methods',
    'authorization_servers',
    'authorization_server_scopes',
    'authorization_server_claims',
    'authorization_server_policies',
    'user_grants',
    'application_grants',
    'network_zones',
]
const IDENTITY_ENGINE_TABLES = ['devices', 'device_users', 'authenticators', 'authenticator_methods']
const API_ACCESS_MANAGEMENT_TABLES = [
    'authorization_servers',
    'authorization_server_scopes',
    'authorization_server_claims',
    'authorization_server_policies',
]
// The scopes the connector's setup caption asks for.
const SCOPES = [
    'okta.users.read',
    'okta.groups.read',
    'okta.apps.read',
    'okta.logs.read',
    'okta.policies.read',
    'okta.devices.read',
    'okta.roles.read',
    'okta.idps.read',
    'okta.authenticators.read',
    'okta.authorizationServers.read',
    'okta.appGrants.read',
    'okta.networkZones.read',
]

const tableRows = () => DOC.split('\n').filter((line) => /^\| `[a-z_]+`/.test(line))
const tableRow = (table) => tableRows().find((line) => line.startsWith(`| \`${table}\` `))
const syncModeCell = (row) => row.split('|')[2].trim()

test('Okta doc lists every connector table and no others', () => {
    const listed = tableRows().map((row) => row.match(/^\| `([a-z_]+)`/)[1])
    assert.deepEqual([...listed].sort(), [...INCREMENTAL_TABLES, ...FULL_REFRESH_TABLES].sort())
})

for (const table of INCREMENTAL_TABLES) {
    test(`Okta doc lists \`${table}\` as incremental or append`, () => {
        const row = tableRow(table)
        assert.ok(row, `missing a table row for \`${table}\``)
        assert.equal(syncModeCell(row), 'Incremental or append')
    })
}

for (const table of FULL_REFRESH_TABLES) {
    test(`Okta doc lists \`${table}\` as full refresh`, () => {
        const row = tableRow(table)
        assert.ok(row, `missing a table row for \`${table}\``)
        assert.equal(syncModeCell(row), 'Full refresh')
    })
}

for (const table of IDENTITY_ENGINE_TABLES) {
    test(`Okta doc says \`${table}\` needs Okta Identity Engine`, () => {
        assert.match(tableRow(table) ?? '', /Requires Okta Identity Engine/)
    })
}

for (const table of API_ACCESS_MANAGEMENT_TABLES) {
    test(`Okta doc says \`${table}\` needs API Access Management`, () => {
        assert.match(tableRow(table) ?? '', /Requires API Access Management/)
    })
}

for (const scope of SCOPES) {
    test(`Okta doc recommends the \`${scope}\` scope`, () => {
        assert.ok(DOC.includes(`- \`${scope}\``), `missing scope \`${scope}\``)
    })
}
