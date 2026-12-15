const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'huntr.md'),
    'utf8'
)

const DATASETS = DOC.split('## Available datasets and endpoints')[1].split('\n## ')[0]

// Mirrors HUNTR_ENDPOINTS in products/warehouse_sources/sources/huntr/settings.py in PostHog/posthog.
const ENDPOINTS = [
    ['members', '/members', ['id']],
    ['advisors', '/advisors', ['id']],
    ['candidates', '/candidates', ['id']],
    ['jobs', '/jobs', ['id']],
    ['job_posts', '/job-posts', ['id']],
    ['employers', '/employers', ['id']],
    ['activities', '/activities', ['id']],
    ['actions', '/actions', ['id']],
    ['activity_categories', '/activity-categories', ['id']],
    ['tags', '/tags', ['id']],
    ['member_groups', '/member-groups', ['id']],
    ['member_fields', '/member-fields', ['id']],
    ['goals', '/goals', ['id']],
    ['member_notes', '/notes/members', ['id']],
    ['candidate_action_metrics', '/candidates/{candidate_id}/action-metrics', ['candidate_id', 'action_type']],
]

const rows = DATASETS.split('\n')
    .filter((line) => /^\|\s*`/.test(line))
    .map((line) =>
        line
            .split('|')
            .slice(1, -1)
            .map((cell) => cell.trim())
    )

test('Huntr datasets table has one row per connector endpoint', () => {
    assert.deepEqual(rows.map(([dataset]) => dataset.replace(/`/g, '')).sort(), ENDPOINTS.map(([name]) => name).sort())
})

for (const [name, endpointPath, primaryKeys] of ENDPOINTS) {
    test(`Huntr datasets table gives the path and primary key for \`${name}\``, () => {
        const row = rows.find(([dataset]) => dataset === `\`${name}\``)
        assert.ok(row, `missing row for \`${name}\``)
        const [, docPath, , docKeys] = row
        assert.equal(docPath, `\`${endpointPath}\``)
        assert.deepEqual(
            docKeys.match(/`[^`]+`/g),
            primaryKeys.map((key) => `\`${key}\``)
        )
    })
}

test('Huntr doc keeps the generated tables catalog', () => {
    assert.ok(DOC.includes('<SourceTables />'))
})
