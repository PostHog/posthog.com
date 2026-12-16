const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'genesys-cloud.md'),
    'utf8'
)

const section = (heading) => {
    const start = DOC.indexOf(heading)
    assert.notEqual(start, -1, `missing section ${heading}`)
    const next = DOC.indexOf('\n#', start + heading.length)
    return DOC.slice(start, next === -1 ? undefined : next)
}

const INTRO = DOC.split('\n## ')[0]
const PERMISSIONS = section('### Required permissions')
const SYNC_MODES = section('## Sync modes')

// Mirrors GENESYS_CLOUD_ENDPOINTS in products/warehouse_sources/sources/genesys_cloud/settings.py in PostHog/posthog.
// `null` means the endpoint config sets no permission.
const FULL_REFRESH_TABLES = {
    users: null,
    queues: 'routing:queue:view',
    queue_members: 'routing:queue:view',
    wrapup_codes: 'routing:wrapupCode:view',
    skills: 'routing:skill:view',
    divisions: null,
    roles: 'authorization:role:view',
    teams: 'groups:team:view',
    team_members: 'groups:team:view',
    groups: null,
    group_members: null,
    external_organizations: 'externalContacts:externalOrganization:view',
    external_contacts: 'externalContacts:contact:view',
    external_contact_notes: 'externalContacts:contact:view',
    evaluations: 'quality:evaluation:view',
    evaluation_forms: 'quality:evaluationForm:view',
    flows: 'architect:flow:view',
    presence_definitions: 'presence:presenceDefinition:view',
    outbound_campaigns: 'outbound:campaign:view',
}

const NEW_TABLES = {
    roles: 'roles',
    team_members: 'team members',
    group_members: 'group members',
    external_contact_notes: 'external contact notes',
}

const permissionRow = (table) =>
    PERMISSIONS.split('\n').find(
        (line) =>
            line.startsWith('|') &&
            line
                .split('|')[1]
                .split(',')
                .some((t) => t.trim() === table)
    )

for (const label of Object.values(NEW_TABLES)) {
    test(`Genesys Cloud intro lists ${label}`, () => {
        assert.match(INTRO, new RegExp(`\\b${label}\\b`))
    })
}

for (const [table, permission] of Object.entries(FULL_REFRESH_TABLES)) {
    test(`Genesys Cloud permissions table lists \`${table}\``, () => {
        const row = permissionRow(table)
        assert.ok(row, `no permissions row for ${table}`)
        if (permission) {
            assert.ok(row.includes(`\`${permission}\``), `${table} row lacks \`${permission}\``)
        } else {
            assert.match(row, /No specific permission required/)
        }
    })

    test(`Genesys Cloud sync modes list \`${table}\` as full refresh`, () => {
        const fullRefresh = SYNC_MODES.split('\n').find((line) => /full table refresh/.test(line))
        assert.ok(fullRefresh, 'no full table refresh sentence')
        assert.match(fullRefresh, new RegExp(`[(, ]${table}[,)]`))
    })
}
