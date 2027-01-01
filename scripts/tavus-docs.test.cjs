const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'tavus.md'),
    'utf8'
)

// Mirrors TAVUS_ENDPOINTS in products/warehouse_sources/sources/tavus/settings.py in PostHog/posthog-private.
const TABLES = [
    'videos',
    'replicas',
    'personas',
    'conversations',
    'memory_stores',
    'faces',
    'pals',
    'transcriptions',
    'canvas_interactions',
    'deployments',
    'objectives',
    'documents',
    'skills',
    'pal_skills',
    'tools',
    'pal_tools',
    'voices',
]

const section = (heading) => {
    const start = DOC.indexOf(`## ${heading}\n`)
    assert.notEqual(start, -1, `"${heading}" section is missing`)
    const end = DOC.indexOf('\n## ', start + 1)
    return DOC.slice(start, end === -1 ? undefined : end)
}

const tableRow = (heading, name) =>
    section(heading)
        .split('\n')
        .find((line) => line.startsWith(`| \`${name}\``))

for (const name of TABLES) {
    test(`Tavus doc gives ${name} a full refresh sync mode`, () => {
        assert.match(tableRow('Sync modes', name) ?? '', /\|\s*Full refresh\s*\|\s*$/)
    })

    test(`Tavus doc describes ${name} in the available tables`, () => {
        assert.match(tableRow('Available tables', name) ?? '', /^\|\s*`\w+`\s*\|\s*\S.*\|\s*$/)
    })
}

test('Tavus doc keeps the generated tables component', () => {
    assert.match(DOC, /<SourceTables \/>/)
})
