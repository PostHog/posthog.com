const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'hubspot.md'),
    'utf8'
)

// Mirrors the `required_scope` of each scope-gated endpoint in
// products/warehouse_sources/sources/hubspot/settings.py in PostHog/posthog.
const SCOPE_GATED_TABLES = {
    leads: 'crm.objects.leads.read',
    forecasts: 'crm.objects.forecasts.read',
    conversation_threads: 'conversations.read',
    users: 'crm.objects.users.read',
    teams: 'settings.users.teams.read',
    marketing_campaigns: 'marketing.campaigns.read',
    goal_targets: 'crm.objects.goals.read',
    marketing_events: 'crm.objects.marketing_events.read',
    audit_logs: 'account-info.security.read',
    blog_posts: 'cms.blogs.blog_posts.read',
}

const scopeRows = () =>
    Object.fromEntries(
        [...DOC.matchAll(/^\| `([a-z_]+)` +\| `([a-z._-]+)` +\|/gm)].map((match) => [match[1], match[2]])
    )

for (const [table, scope] of Object.entries(SCOPE_GATED_TABLES)) {
    test(`HubSpot doc lists the \`${scope}\` scope for \`${table}\``, () => {
        assert.equal(scopeRows()[table], scope)
    })
}

test('HubSpot doc lists no scope-gated table that the connector does not have', () => {
    assert.deepEqual(Object.keys(scopeRows()).sort(), Object.keys(SCOPE_GATED_TABLES).sort())
})

const INTRO = DOC.split('\n## ')[0]

for (const name of ['goal targets', 'marketing events', 'audit logs', 'blog posts']) {
    test(`HubSpot doc intro names ${name}`, () => {
        assert.match(INTRO, new RegExp(name))
    })
}

const SYNC_MODES = DOC.split('\n## Sync modes')[1].split('\n## ')[0]

// `goal_targets` is a CRM object with `hs_lastmodifieddate` as its cursor. `audit_logs` and
// `blog_posts` set `incremental_field` (merge only, no append). `marketing_events` has none.
test('HubSpot doc gives the incremental field for audit_logs and blog_posts', () => {
    assert.match(SYNC_MODES, /`audit_logs`[^\n]*`occurredAt`/)
    assert.match(SYNC_MODES, /`blog_posts`[^\n]*`updated`/)
})

test('HubSpot doc says marketing_events is full refresh only', () => {
    assert.match(SYNC_MODES, /`marketing_events`[^\n]*full refresh/)
})
