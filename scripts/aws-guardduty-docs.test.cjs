const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'aws-guardduty.md'),
    'utf8'
)

// Mirrors AWS_SESSION_ACTIONS and ENDPOINTS in
// products/warehouse_sources/sources/aws_guardduty/settings.py in PostHog/posthog-private.
const IAM_ACTIONS = [
    'guardduty:ListDetectors',
    'guardduty:GetDetector',
    'guardduty:ListFindings',
    'guardduty:GetFindings',
    'guardduty:ListMembers',
    'guardduty:ListCoverage',
    'guardduty:DescribeMalwareScans',
    'guardduty:ListMalwareScans',
    'guardduty:GetUsageStatistics',
]

const FULL_REFRESH_TABLES = [
    'detectors',
    'members',
    'coverage',
    'malware_scans',
    'malware_protection_scans',
    'usage_statistics',
]

const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']

const section = (heading) => {
    const start = DOC.indexOf(heading)
    assert.notEqual(start, -1, `missing "${heading}" section`)
    const next = DOC.slice(start + heading.length).search(/\n## /)
    return next === -1 ? DOC.slice(start) : DOC.slice(start, start + heading.length + next)
}

const policyActions = () => {
    const json = section('## Creating IAM credentials').match(/```json\n([\s\S]*?)```/)
    assert.ok(json, 'missing example IAM policy')
    return JSON.parse(json[1]).Statement.flatMap((statement) => statement.Action)
}

test('AWS GuardDuty doc keeps the generated table catalog', () => {
    assert.match(DOC, /<SourceTables \/>/)
})

for (const action of IAM_ACTIONS) {
    test(`AWS GuardDuty prerequisites list \`${action}\``, () => {
        assert.ok(section('## Prerequisites').includes(`- \`${action}\``), `missing \`${action}\``)
    })

    test(`AWS GuardDuty example policy grants \`${action}\``, () => {
        assert.ok(policyActions().includes(action), `missing ${action}`)
    })
}

test('AWS GuardDuty example policy grants only the actions the source calls', () => {
    assert.deepEqual([...policyActions()].sort(), [...IAM_ACTIONS].sort())
})

test('AWS GuardDuty troubleshooting gives the correct permission count', () => {
    const count = NUMBER_WORDS[IAM_ACTIONS.length]
    assert.match(section('## Troubleshooting'), new RegExp(`all ${count} \`guardduty:\\*\` permissions`))
})

test('AWS GuardDuty doc lists `findings` as incremental on `updated_at`', () => {
    assert.match(section('## Sync modes'), /`findings` table supports incremental sync using `updated_at`/)
})

for (const table of FULL_REFRESH_TABLES) {
    test(`AWS GuardDuty doc lists \`${table}\` as full refresh`, () => {
        const sentence = section('## Sync modes').match(/All other tables[^.]*full refresh/)
        assert.ok(sentence, 'missing full refresh sentence')
        assert.ok(sentence[0].includes(`\`${table}\``), `missing \`${table}\``)
    })
}
