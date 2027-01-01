const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'surveymonkey.md'),
    'utf8'
)

// Mirrors the setup caption in products/warehouse_sources/sources/surveymonkey/source.py in
// PostHog/posthog-private. The `groups` and `group_members` tables need `groups_read`.
const tokenSection = () => DOC.split('## Creating a SurveyMonkey access token')[1].split('\n## ')[0]

for (const [scope, tables] of [
    ['contacts_read', /contacts tables/],
    ['groups_read', /`groups` and `group_members` tables/],
]) {
    test(`SurveyMonkey token steps list \`${scope}\` for the tables that need it`, () => {
        const line = tokenSection()
            .split('\n')
            .find((l) => l.trim().startsWith(`- \`${scope}\``))
        assert.ok(line, `missing a read scope line for \`${scope}\``)
        assert.match(line, tables)
    })
}

for (const scope of ['surveys_read', 'responses_read_detail', 'collectors_read']) {
    test(`SurveyMonkey token steps list the required \`${scope}\` scope`, () => {
        assert.ok(tokenSection().includes(`- \`${scope}\``), `missing \`${scope}\``)
    })
}
