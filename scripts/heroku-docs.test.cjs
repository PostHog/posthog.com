const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'heroku.md'),
    'utf8'
)

const start = DOC.indexOf('## Supported tables')
const SUPPORTED = DOC.slice(start, DOC.indexOf('\n## ', start + 1))

// One bullet in the "Supported tables" section that names the table in bold.
const bulletFor = (table) =>
    SUPPORTED.split('\n').find((line) => line.startsWith('- ') && line.includes(`**${table}**`))

test('Heroku doc keeps the generated table catalog', () => {
    assert.notEqual(start, -1, 'missing "## Supported tables" section')
    assert.match(SUPPORTED, /<SourceTables \/>/)
})

// Mirrors HEROKU_ENDPOINTS in products/warehouse_sources/sources/heroku/settings.py in PostHog/posthog-private.
const CASES = [
    ['teams', /Heroku Teams or Enterprise/],
    ['team_apps', /Heroku Teams or Enterprise/],
    ['team_members', /Heroku Teams or Enterprise/],
    ['team_monthly_usage', /Enterprise.*last 12 months.*don't sync by default/],
    ['team_daily_usage', /Enterprise.*last 12 months.*don't sync by default/],
    ['addon_services', /public add-on catalog/],
]

for (const [table, pattern] of CASES) {
    test(`Heroku doc explains which accounts get \`${table}\``, () => {
        const bullet = bulletFor(table)
        assert.ok(bullet, `no bullet names **${table}**`)
        assert.match(bullet, pattern)
    })
}
