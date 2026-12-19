const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'genesys-cloud.md'),
    'utf8'
)

// Mirrors GENESYS_CLOUD_ENDPOINTS in products/warehouse_sources/sources/genesys_cloud/settings.py
// in PostHog/posthog-private. `null` means the endpoint sets no permission.
// learning_assignments also reads the learning_modules listing, so it needs that permission too.
const TABLE_PERMISSIONS = {
    conversations: ['analytics:conversationDetail:view'],
    calls: ['analytics:conversationDetail:view'],
    participants: ['analytics:conversationDetail:view'],
    users: null,
    queues: ['routing:queue:view'],
    wrapup_codes: ['routing:wrapupCode:view'],
    skills: ['routing:skill:view'],
    divisions: null,
    external_organizations: ['externalContacts:externalOrganization:view'],
    external_contacts: ['externalContacts:contact:view'],
    teams: ['groups:team:view'],
    groups: null,
    user_status_history: ['analytics:userDetail:view'],
    queue_members: ['routing:queue:view'],
    evaluations: ['quality:evaluation:view'],
    evaluation_forms: ['quality:evaluationForm:view'],
    flows: ['architect:flow:view'],
    presence_definitions: ['presence:presenceDefinition:view'],
    outbound_campaigns: ['outbound:campaign:view'],
    roles: ['authorization:role:view'],
    team_members: ['groups:team:view'],
    group_members: null,
    external_contact_notes: ['externalContacts:contact:view'],
    learning_modules: ['learning:module:view'],
    learning_assignments: ['learning:assignment:view', 'learning:module:view'],
    speech_and_text_analytics_topics: ['speechAndTextAnalytics:topic:view'],
}

const INCREMENTAL_TABLES = ['conversations', 'calls', 'participants', 'user_status_history']

function section(heading) {
    const start = DOC.indexOf(`## ${heading}`)
    assert.ok(start !== -1, `missing "## ${heading}" section`)
    const end = DOC.indexOf('\n## ', start + 1)
    return DOC.slice(start, end === -1 ? undefined : end)
}

function permissionRows() {
    const rows = {}
    for (const line of section('Adding a data source').split('\n')) {
        const match = line.match(/^\|\s*([a-z_, ]+?)\s*\|\s*(.+?)\s*\|$/)
        if (!match) {
            continue
        }
        const permissions = [...match[2].matchAll(/`([^`]+)`/g)].map((m) => m[1]).sort()
        for (const table of match[1].split(',').map((t) => t.trim())) {
            assert.ok(!(table in rows), `\`${table}\` is in the permissions table more than once`)
            rows[table] = permissions
        }
    }
    return rows
}

function fullRefreshTables() {
    const match = section('Sync modes').match(/All other tables \(([^)]+)\) use full table refresh/)
    assert.ok(match, 'missing the full-refresh table list')
    return match[1].split(',').map((t) => t.trim())
}

test('Genesys Cloud doc lists every table in the permissions table', () => {
    assert.deepEqual(Object.keys(permissionRows()).sort(), Object.keys(TABLE_PERMISSIONS).sort())
})

for (const [table, permissions] of Object.entries(TABLE_PERMISSIONS)) {
    test(`Genesys Cloud doc gives the permissions for \`${table}\``, () => {
        assert.deepEqual(permissionRows()[table], permissions ? [...permissions].sort() : [])
    })
}

test('Genesys Cloud doc lists every non-incremental table as full refresh', () => {
    const expected = Object.keys(TABLE_PERMISSIONS).filter((t) => !INCREMENTAL_TABLES.includes(t))
    assert.deepEqual(fullRefreshTables().sort(), expected.sort())
})

for (const name of ['learning modules', 'learning assignments', 'speech and text analytics topics']) {
    test(`Genesys Cloud doc overview names ${name}`, () => {
        const overview = DOC.slice(DOC.indexOf('The Genesys Cloud connector syncs'), DOC.indexOf('## Prerequisites'))
        assert.ok(overview.includes(name), `overview omits ${name}`)
    })
}
