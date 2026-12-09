const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'greenhouse.md'),
    'utf8'
)

// Tables with `v3_only=True` in products/warehouse_sources/sources/greenhouse/settings.py in PostHog/posthog.
const V3_ONLY_TABLES = [
    'job_interview_stages',
    'openings',
    'user_roles',
    'custom_fields',
    'custom_field_options',
    'candidate_tags',
    'demographic_answers',
    'eeoc',
    'notes',
    'demographic_question_sets',
    'demographic_questions',
    'demographic_answer_options',
    'prospect_pools',
    'prospect_pool_stages',
    'approval_flows',
    'approver_groups',
    'approvers',
]

test('Greenhouse doc has no manual table list that can drift from the generated catalog', () => {
    assert.doesNotMatch(DOC, /^## Available tables/m)
    assert.doesNotMatch(DOC, /^\|\s*`[a-z_]+`\s*\|/m)
})

test('Greenhouse doc renders the generated table catalog', () => {
    assert.match(DOC, /^## Supported tables\s*\n[\s\S]*<SourceTables \/>/m)
})

test('Greenhouse doc keeps the incremental and full refresh explanation', () => {
    assert.match(DOC, /incremental[^.]*only new or updated records/i)
    assert.match(DOC, /full refresh[^.]*reload/i)
})

test('Greenhouse doc says v3-only tables need a Harvest v3 source', () => {
    const section = DOC.split(/^### Harvest v3-only tables/m)[1]
    assert.ok(section, 'missing "Harvest v3-only tables" section')
    const body = section.split(/^#/m)[0]
    assert.match(body, /Harvest v1 sources? (do|does) not/i)
    for (const table of V3_ONLY_TABLES) {
        assert.ok(body.includes(`\`${table}\``), `v3-only table ${table} missing`)
    }
})

test('Greenhouse doc names the full refresh v3-only tables', () => {
    assert.match(DOC, /`demographic_questions`[^.]*`demographic_answer_options`[^.]*full refresh/i)
})
