const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'astronomer.md'),
    'utf8'
)

// Mirrors ENDPOINTS in products/warehouse_sources/sources/astronomer/settings.py in PostHog/posthog-private.
const TABLE_PERMISSIONS = {
    deployments: ['organization.deployments.get'],
    deploys: ['deployment.deploys.get', 'organization.deployments.get'],
    workspaces: ['organization.workspaces.get'],
    clusters: ['organization.clusters.get'],
    users: ['organization.users.get'],
    teams: ['organization.teams.get'],
    team_members: ['organization.teams.get'],
}

const tableRows = (table) => DOC.split('\n').filter((line) => line.startsWith(`| \`${table}\``))

for (const [table, permissions] of Object.entries(TABLE_PERMISSIONS)) {
    test(`Astronomer doc lists the permissions for \`${table}\``, () => {
        const rows = tableRows(table)
        assert.ok(
            rows.some((row) => permissions.every((permission) => row.includes(`\`${permission}\``))),
            `no permission row for \`${table}\` with ${permissions.join(', ')}`
        )
    })

    test(`Astronomer doc lists the sync method for \`${table}\``, () => {
        assert.ok(
            tableRows(table).some((row) => row.includes('Full refresh')),
            `no supported-table row for \`${table}\``
        )
    })
}
