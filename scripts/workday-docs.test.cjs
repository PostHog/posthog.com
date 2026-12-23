const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'workday.md'),
    'utf8'
)

// Mirrors the source caption in products/warehouse_sources/sources/workday/source.py in PostHog/posthog.
// The last four tables are in `SHOULD_SYNC_DEFAULT` (settings.py), so they start disabled.
const TABLE_PERMISSIONS = [
    { table: 'worker_time_blocks', permission: '`Time Tracking` scope' },
    { table: 'worker_pay_slips', permission: '`Core Payroll` scope' },
    { table: 'worker_organizations', permission: '`Organizations and Roles` scope' },
    { table: 'supervisory_organization_members', permission: '`Organizations and Roles` scope' },
    { table: 'worker_time_off_entries', permission: '`Time Off and Leave` scope' },
    { table: 'worker_service_dates', permission: '`Worker Data: Service Dates` domain' },
]

const DISABLED_BY_DEFAULT = [
    'worker_organizations',
    'supervisory_organization_members',
    'worker_time_off_entries',
    'worker_service_dates',
]

const permissionRow = (table) => DOC.split('\n').find((line) => line.startsWith(`| \`${table}\` `))

test('Workday doc asks for the `staffing` scope', () => {
    assert.match(DOC, /with the `staffing` scope/)
})

for (const { table, permission } of TABLE_PERMISSIONS) {
    test(`Workday doc names the ${permission} for the \`${table}\` table`, () => {
        const row = permissionRow(table)
        assert.ok(row, `missing a permissions row for \`${table}\``)
        assert.ok(row.includes(permission), `the \`${table}\` row does not name the ${permission}`)
    })
}

for (const table of DISABLED_BY_DEFAULT) {
    test(`Workday doc says the \`${table}\` table is off by default`, () => {
        assert.match(permissionRow(table) ?? '', /\| Off +\|$/)
    })
}

test('Workday doc says the other permission tables are on by default', () => {
    for (const { table } of TABLE_PERMISSIONS.filter(({ table }) => !DISABLED_BY_DEFAULT.includes(table))) {
        assert.match(permissionRow(table) ?? '', /\| On +\|$/, `\`${table}\` is not marked on by default`)
    }
})
