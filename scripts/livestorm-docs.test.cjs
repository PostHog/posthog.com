const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'livestorm.md'),
    'utf8'
)

// Mirrors LIVESTORM_ENDPOINTS and OPT_IN_ENDPOINTS in
// products/warehouse_sources/sources/livestorm/settings.py in PostHog/posthog-private.
const TABLES = {
    events: { syncMode: 'Incremental or full refresh', onByDefault: 'Yes', scope: 'Events' },
    sessions: { syncMode: 'Incremental or full refresh', onByDefault: 'Yes', scope: 'Events' },
    people: { syncMode: 'Full refresh', onByDefault: 'Yes', scope: 'Events' },
    session_people: { syncMode: 'Incremental or full refresh', onByDefault: 'Yes', scope: 'Events', fanout: true },
    session_chat_messages: { syncMode: 'Full refresh', onByDefault: 'No', scope: 'Events', fanout: true },
    session_questions: { syncMode: 'Full refresh', onByDefault: 'No', scope: 'Events', fanout: true },
    session_recordings: { syncMode: 'Full refresh', onByDefault: 'No', scope: 'Events', fanout: true },
    team_members: { syncMode: 'Full refresh', onByDefault: 'No', scope: 'Admin' },
    people_attributes: { syncMode: 'Full refresh', onByDefault: 'No', scope: 'Admin' },
}

const section = (heading) => {
    const start = DOC.indexOf(heading)
    assert.notEqual(start, -1, `missing "${heading}" section`)
    const next = DOC.slice(start + heading.length).search(/\n## /)
    return next === -1 ? DOC.slice(start) : DOC.slice(start, start + heading.length + next)
}

const row = (heading, table) => {
    const line = section(heading)
        .split('\n')
        .find((l) => new RegExp(`^\\|\\s*\`${table}\`\\s*\\|`).test(l))
    assert.ok(line, `missing \`${table}\` row in "${heading}"`)
    return line
        .split('|')
        .slice(1, -1)
        .map((cell) => cell.trim())
}

const prerequisiteLine = (scope) =>
    section('## Prerequisites')
        .split('\n')
        .find((l) => l.includes(`**${scope}** scope`))

test('Livestorm doc keeps the generated table catalog', () => {
    assert.match(DOC, /<SourceTables \/>/)
})

for (const [table, expected] of Object.entries(TABLES)) {
    test(`Livestorm doc lists \`${table}\` with sync mode "${expected.syncMode}"`, () => {
        assert.equal(row('## Sync modes', table)[1], expected.syncMode)
    })

    test(`Livestorm doc lists \`${table}\` as on by default: ${expected.onByDefault}`, () => {
        assert.equal(row('## Available tables', table)[2], expected.onByDefault)
    })

    test(`Livestorm doc puts \`${table}\` under the ${expected.scope} scope`, () => {
        const line = prerequisiteLine(expected.scope)
        assert.ok(line, `missing ${expected.scope} scope line`)
        assert.ok(line.includes(`\`${table}\``), `\`${table}\` missing from ${expected.scope} scope line`)
    })

    if (expected.fanout) {
        test(`Livestorm doc says \`${table}\` reads every session and counts against the API quota`, () => {
            assert.match(row('## Available tables', table)[3], /Reads every session per sync/)
            const quota = DOC.split('\n').find((l) => l.includes('**API quota:**'))
            assert.ok(quota && quota.includes(`\`${table}\``), `\`${table}\` missing from API quota note`)
        })
    }
}

test('Livestorm doc says the recording download link expires', () => {
    assert.match(DOC, /`session_recordings`[^\n]*`url`[^\n]*expires/)
})
