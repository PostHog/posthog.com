const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'snyk.md'),
    'utf8'
)

const INTRO = DOC.split('\n## ')[0]
const PREREQUISITES = DOC.split('## Prerequisites')[1].split('\n## ')[0]
const SUPPORTED_TABLES = DOC.split('## Supported tables')[1].split('\n## ')[0]

// Mirrors the `policies` entry in SNYK_ENDPOINTS in
// products/warehouse_sources/sources/snyk/settings.py in PostHog/posthog.
test('Snyk intro lists policies', () => {
    assert.match(INTRO, /connector pulls[^.]*\bpolicies\b[^.]*into the PostHog Data warehouse/)
})

for (const pattern of [/Snyk Code Consistent Ignores/, /`policies`/, /\b403\b/, /\b404\b/, /skips an organization/]) {
    test(`Snyk prerequisites for policies match ${pattern}`, () => {
        const bullet = PREREQUISITES.split('\n').find((line) => line.startsWith('- **Policies:**'))
        assert.ok(bullet, 'missing policies prerequisite')
        assert.match(bullet, pattern)
    })
}

test('Snyk doc says policies has an organization_id column', () => {
    const sentence = SUPPORTED_TABLES.split(/(?<=\.)\s/).find((s) => s.includes('`organization_id`'))
    assert.ok(sentence && /\bpolicies\b/.test(sentence), 'organization_id sentence does not name policies')
})
