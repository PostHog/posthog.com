const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'hibob.md'),
    'utf8'
)

// Mirrors the keys of `HIBOB_ENDPOINTS` in products/warehouse_sources/sources/hibob/settings.py
// in PostHog/posthog. Every table is full refresh (`INCREMENTAL_FIELDS` is empty).
const TABLES = [
    'employees',
    'tasks',
    'time_off_calendars',
    'employee_lifecycle',
    'employee_employment',
    'employee_work',
    'employee_salaries',
    'employee_deductions',
    'employee_entitlements',
    'employee_variable_pay',
    'employee_dependents',
    'employee_right_to_work',
    'employee_equities',
    'candidates',
    'applications',
    'job_openings',
    'interviews',
    'offers',
    'time_off_request_changes',
    'named_lists',
    'employers',
    'work_locations',
    'skills',
    'skill_proficiency_levels',
    'job_roles',
    'job_families',
    'goals',
    'goal_key_results',
    'employee_actual_payments',
    'time_off_policy_types',
    'time_off_policies',
]

const documentedTables = () => [...DOC.matchAll(/^\| `([a-z_]+)` +\|/gm)].map((match) => match[1]).sort()

for (const table of TABLES) {
    test(`HiBob doc lists the \`${table}\` table`, () => {
        assert.ok(documentedTables().includes(table), `missing \`${table}\` in the available tables`)
    })
}

test('HiBob doc lists no table that the connector does not sync', () => {
    assert.deepEqual(documentedTables(), [...TABLES].sort())
})

test('HiBob doc says every table is full refresh', () => {
    assert.match(DOC, /all tables use \*\*full refresh\*\*/i)
})

test('HiBob doc names the time off changes window', () => {
    assert.match(DOC, /`time_off_request_changes`[^.]*180 days/)
})
