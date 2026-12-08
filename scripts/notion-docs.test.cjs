const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'notion.md'),
    'utf8'
)

// Mirrors NOTION_ENDPOINTS in products/warehouse_sources/sources/notion/settings.py in PostHog/posthog.
const STANDARD_TABLES = ['pages', 'databases', 'users', 'blocks', 'comments', 'views']

// Admin API tables, with the organization bot token scope that each one needs.
const ENTERPRISE_TABLES = {
    permission_groups: 'permission-group:read',
    permission_group_members: 'permission-group:read',
    user_credit_usage: 'user:read',
    agent_credit_usage: 'workflows:read',
    credit_access_policies: 'credit-limit-policy:read',
    credit_access_policy_assignments: 'credit-limit-policy:read',
}

function section(heading) {
    const start = DOC.indexOf(`\n## ${heading}\n`)
    assert.notEqual(start, -1, `missing "## ${heading}" section`)
    const end = DOC.indexOf('\n## ', start + 1)
    return DOC.slice(start, end === -1 ? undefined : end)
}

function tableRow(text, table) {
    return text.split('\n').find((line) => new RegExp(`^\\|\\s*\`?${table}\`?\\s*\\|`).test(line))
}

for (const table of [...STANDARD_TABLES, ...Object.keys(ENTERPRISE_TABLES)]) {
    test(`Notion doc lists \`${table}\` in the available tables`, () => {
        assert.ok(tableRow(section('Available tables'), table), `missing row for ${table}`)
    })
}

for (const table of STANDARD_TABLES) {
    test(`Notion doc does not mark \`${table}\` as Enterprise only`, () => {
        assert.doesNotMatch(tableRow(section('Available tables'), table), /Enterprise|organization bot token/i)
        assert.equal(tableRow(section('Enterprise tables'), table), undefined)
    })
}

for (const [table, scope] of Object.entries(ENTERPRISE_TABLES)) {
    test(`Notion doc lists the \`${scope}\` scope for \`${table}\``, () => {
        const row = tableRow(section('Enterprise tables'), table)
        assert.ok(row, `missing Enterprise row for ${table}`)
        assert.ok(row.includes(`\`${scope}\``), `wrong scope for ${table}: ${row}`)
    })
}

test('Notion doc names every Enterprise scope in the token setup step', () => {
    const step = section('Enterprise tables').match(/organization bot token with the scopes you need \(([^)]*)\)/)
    assert.ok(step, 'missing scope list in the token setup step')
    for (const scope of new Set(Object.values(ENTERPRISE_TABLES))) {
        assert.ok(step[1].includes(`\`${scope}\``), `missing ${scope} in the token setup step`)
    }
})

test('Notion doc says every table is full refresh only', () => {
    assert.match(section('Sync modes'), /Notion tables support \*\*full refresh only\*\*/)
})
