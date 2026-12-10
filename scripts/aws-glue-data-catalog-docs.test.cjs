const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'aws-glue-data-catalog.md'),
    'utf8'
)

// Mirrors ENDPOINTS and AWS_SESSION_ACTIONS in
// products/warehouse_sources/sources/aws_glue_data_catalog/settings.py in PostHog/posthog-private.
const TABLE_PERMISSIONS = {
    databases: ['glue:GetDatabases'],
    tables: ['glue:GetDatabases', 'glue:GetTables'],
    partitions: ['glue:GetPartitions'],
    table_versions: ['glue:GetTableVersions'],
    jobs: ['glue:GetJobs'],
    job_runs: ['glue:GetJobRuns'],
    crawlers: ['glue:GetCrawlers'],
    crawls: ['glue:ListCrawls'],
    crawler_metrics: ['glue:GetCrawlerMetrics'],
    classifiers: ['glue:GetClassifiers'],
    workflow_runs: ['glue:ListWorkflows', 'glue:GetWorkflowRuns'],
    workflows: ['glue:ListWorkflows', 'glue:BatchGetWorkflows'],
    data_quality_results: ['glue:ListDataQualityResults'],
    data_quality_results_v2: ['glue:ListDataQualityResultsV2'],
    data_quality_rulesets: ['glue:ListDataQualityRulesets'],
    data_quality_ruleset_evaluation_runs: ['glue:ListDataQualityRulesetEvaluationRuns'],
    triggers: ['glue:GetTriggers'],
    connections: ['glue:GetConnections'],
    schema_registries: ['glue:ListRegistries'],
    schemas: ['glue:ListSchemas'],
    schema_versions: ['glue:ListSchemaVersions'],
    column_statistics: ['glue:GetDatabases', 'glue:GetTables', 'glue:GetTable', 'glue:GetColumnStatisticsForTable'],
    table_optimizer_runs: ['glue:GetDatabases', 'glue:GetTables', 'glue:ListTableOptimizerRuns'],
    sessions: ['glue:ListSessions'],
    user_defined_functions: ['glue:GetUserDefinedFunctions'],
    integrations: ['glue:DescribeIntegrations'],
}

const SOURCE_ACTIONS = [
    'glue:BatchGetWorkflows',
    'glue:DescribeIntegrations',
    'glue:GetClassifiers',
    'glue:GetColumnStatisticsForTable',
    'glue:GetConnections',
    'glue:GetCrawlerMetrics',
    'glue:GetCrawlers',
    'glue:GetDatabases',
    'glue:GetJobRuns',
    'glue:GetJobs',
    'glue:GetPartitions',
    'glue:GetTable',
    'glue:GetTableVersions',
    'glue:GetTables',
    'glue:GetTriggers',
    'glue:GetUserDefinedFunctions',
    'glue:GetWorkflowRuns',
    'glue:ListCrawls',
    'glue:ListDataQualityResults',
    'glue:ListDataQualityResultsV2',
    'glue:ListDataQualityRulesetEvaluationRuns',
    'glue:ListDataQualityRulesets',
    'glue:ListRegistries',
    'glue:ListSchemaVersions',
    'glue:ListSchemas',
    'glue:ListSessions',
    'glue:ListTableOptimizerRuns',
    'glue:ListWorkflows',
]

const examplePolicy = () => {
    const match = DOC.match(/```json\n([\s\S]*?)\n```/)
    assert.ok(match, 'missing example policy')
    return JSON.parse(match[1])
}

const permissionRows = () =>
    DOC.split('\n')
        .filter((line) => /^\|\s*`/.test(line))
        .map((line) => {
            const [tables, permissions] = line.split('|').slice(1, 3)
            return {
                tables: [...tables.matchAll(/`([^`]+)`/g)].map((m) => m[1]),
                permissions: [...permissions.matchAll(/`([^`]+)`/g)].map((m) => m[1]),
            }
        })

test('AWS Glue doc keeps the generated table catalog', () => {
    assert.match(DOC, /<SourceTables \/>/)
})

test('AWS Glue example policy grants every action the source calls', () => {
    const actions = examplePolicy().Statement.flatMap((statement) => statement.Action)
    assert.deepEqual([...new Set(actions)].sort(), [...SOURCE_ACTIONS].sort())
})

for (const [table, permissions] of Object.entries(TABLE_PERMISSIONS)) {
    test(`AWS Glue permissions table maps \`${table}\` to ${permissions.join(', ')}`, () => {
        const row = permissionRows().find((r) => r.tables.includes(table))
        assert.ok(row, `missing a permissions row for \`${table}\``)
        for (const permission of permissions) {
            assert.ok(row.permissions.includes(permission), `\`${table}\` row is missing \`${permission}\``)
        }
    })
}
