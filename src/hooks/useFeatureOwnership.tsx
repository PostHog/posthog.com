import React, { useMemo } from 'react'
import { PrivateLink } from '../components/PrivateLink'
import TeamMember from '../components/TeamMember'
import Link from '../components/Link'

export interface Feature {
    slug: string
    feature: string
    owner: string[]
    notes?: React.ReactNode
    label: string | string[] | false
}

interface BaseFeature {
    feature: string
    owner: string[]
    notes?: React.ReactNode
    label?: string | string[] | false
}

const slugify = (text: string): string => {
    return text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
}

const FEATURE_DATA: Record<string, BaseFeature> = {
    actions: {
        feature: 'Actions',
        owner: ['analytics'],
    },
    aeo: {
        feature: 'AEO',
        owner: ['analytics'],
        notes: 'Answer engine optimization.',
        label: false,
    },
    'activity-log': {
        feature: 'Activity log',
        owner: ['platform-features'],
        label: 'feature/activity-logs',
    },
    activity: {
        feature: 'Activity',
        owner: ['analytics'],
        notes: 'Explore events and live events.',
        label: 'feature/activity',
    },
    'admin-console': {
        feature: 'PostHog Admin console',
        owner: ['developer-experience'],
        notes: 'The shared console framework and navigation. Product teams own the tools they add.',
        label: false,
    },
    'agent-proxy': {
        feature: 'Agent proxy',
        owner: ['agent-infrastructure'],
        label: 'feature/agent-proxy',
    },
    'agent-runtime': {
        feature: 'Agent runtime',
        owner: ['agent-infrastructure'],
        label: 'feature/agent-runtime',
    },
    'agentic-provisioning': {
        feature: 'Agentic provisioning',
        owner: ['growth'],
        label: 'feature/agentic-provisioning',
    },
    'ai-datasets': {
        feature: 'AI datasets',
        owner: ['ai-observability'],
        notes: 'Dataset curation, versioning, exports, and retention for AI evaluations.',
        label: 'aio/evals',
    },
    'ai-evaluations': {
        feature: 'AI evaluations',
        owner: ['ai-observability'],
        notes: 'Online and offline evaluations, scorers, trace reviews, review queues, and evaluation reports.',
        label: 'aio/evals',
    },
    'ai-gateway': {
        feature: 'AI gateway',
        owner: ['agent-infrastructure'],
        label: 'feature/ai-gateway',
    },
    'ai-observability': {
        feature: 'AI Observability',
        owner: ['ai-observability'],
        notes: 'LLM tracing, cost and latency analytics, multimodal content, trace summaries, and sentiment analysis.',
        label: 'feature/ai-observability',
    },
    'ai-playground': {
        feature: 'AI playground',
        owner: ['agent-infrastructure'],
        label: false,
    },
    'ai-plugin': {
        feature: 'AI plugin (Claude Code, Codex, Cursor, Gemini CLI)',
        owner: ['context-and-mcp'],
        label: false,
    },
    'ai-trace-clustering': {
        feature: 'AI trace clustering',
        owner: ['ai-observability'],
        notes: 'Groups similar LLM traces to identify usage patterns and failure modes.',
        label: 'feature/aio-clusters',
    },
    alerts: {
        feature: 'Alerts',
        owner: ['apm'],
    },
    annotations: {
        feature: 'Annotations',
        owner: ['analytics'],
    },
    'background-agents': {
        feature: 'Cloud agents',
        owner: ['surfaces'],
        label: 'feature/background-agents',
    },
    'api-codegen': {
        feature: 'API code generation',
        owner: ['developer-experience'],
        notes: 'OpenAPI schema checks, generated TypeScript clients, and MCP tool code generation.',
        label: false,
    },
    'api-structure': {
        feature: 'API structure',
        owner: [],
        notes: <>Shared responsibility, with features owned by the relevant small team.</>,
    },
    authentication: {
        feature: 'Authentication',
        owner: ['platform-features'],
        label: 'feature/auth',
    },
    autocapture: {
        feature: 'Autocapture',
        owner: ['analytics'],
        notes: 'Includes semantic autocapture.',
    },
    'batch-exports': {
        feature: 'Batch exports',
        owner: ['batch-exports'],
    },
    billing: {
        feature: 'Billing',
        owner: ['billing'],
    },
    'business-knowledge': {
        feature: 'Business Knowledge',
        owner: ['conversations'],
        label: false,
    },
    'cache-warming': {
        feature: 'Cache warming',
        owner: ['query-performance'],
    },
    canvases: {
        feature: 'Canvases',
        owner: ['dashboards-and-charts'],
        label: false,
    },
    cli: {
        feature: 'CLI',
        owner: ['growth', 'error-tracking'],
        notes: <>Error tracking owns the symbolication/upload pipeline and symbol/sourcemap upload internals.</>,
    },
    'ci-and-merge-queue': {
        feature: 'CI and merge queue',
        owner: ['developer-experience'],
        notes: (
            <>
                GitHub Actions, Depot CI, Trunk, flaky test quarantine, and workflow-plan (hogli ci:plan). See{' '}
                <Link to="/handbook/engineering/developer-experience">Developer experience</Link>.
            </>
        ),
        label: 'team-devex',
    },
    'client-libraries': {
        feature: 'Client libraries',
        owner: ['client-libraries'],
        notes: <em>See SDKs</em>,
        label: false,
    },
    'product-foundation': {
        feature: 'Product foundation and shared mechanisms',
        owner: ['developer-experience'],
        notes: 'Product scaffolding, isolation, facades, base classes, hogli product:lint, and hogli product:maturity.',
        label: 'team-devex',
    },
    'code-ownership': {
        feature: 'Code ownership and reviewer routing',
        owner: ['developer-experience'],
        notes: 'The owners-yaml package resolves owners.yaml and product.yaml for hogli owners:who and required owner approvals.',
        label: false,
    },
    cohorts: {
        feature: 'Cohorts',
        owner: ['feature-flags'],
    },
    'command-palette': {
        feature: 'Command palette',
        owner: ['platform-ux'],
        label: 'feature/command-bar',
    },
    comments: {
        feature: 'Comments/Discussions',
        owner: ['conversations'],
        label: 'feature/comments',
    },
    'customer-analytics': {
        feature: 'Customer analytics',
        owner: ['analytics'],
    },
    dashboards: {
        feature: 'Dashboards',
        owner: ['dashboards-and-charts'],
    },
    'dashboard-templates': {
        feature: 'Dashboard templates',
        owner: ['dashboards-and-charts'],
    },
    'data-colors-themes': {
        feature: 'Data colors & themes',
        owner: ['platform-ux'],
        label: 'feature/colors-and-themes',
    },
    definitions: {
        feature: 'Event and property definitions',
        owner: ['analytics'],
        notes: 'Event definitions, property definitions, property groups and schema, and the taxonomy.',
        label: ['feature/data-management', 'feature/schema-validation'],
    },
    'data-modeling': {
        feature: 'Data models',
        owner: ['data-modeling'],
        notes: 'Views, materialized views, orchestration, and lineage.',
        label: 'feature/data-modeling',
    },
    'data-quality': {
        feature: 'Data quality checks',
        owner: ['data-modeling'],
        label: false,
    },
    'data-visualization': {
        feature: 'Data visualization',
        owner: ['dashboards-and-charts'],
    },
    'data-pipelines': {
        feature: 'Data pipelines',
        owner: ['workflows'],
        label: 'feature/pipeline',
    },
    'data-warehouse': {
        feature: 'Warehouse',
        owner: ['managed-warehouse'],
        label: 'feature/data-warehouse',
    },
    'embedding-worker': {
        feature: 'Embedding worker',
        owner: ['self-driving'],
        notes: (
            <>
                <TeamMember name="Oliver Browne" /> is the point owner.
            </>
        ),
        label: false,
    },
    'dependency-tooling': {
        feature: 'Dependency updates and publishing',
        owner: ['developer-experience'],
        notes: 'Shared Renovate configuration, dependency checks, package releases, and container image publishing.',
        label: false,
    },
    'django-migrations': {
        feature: 'Django migration tooling',
        owner: ['developer-experience'],
        notes: 'Migration safety checks and django-nextgensquash.',
        label: false,
    },
    'early-access-features': {
        feature: 'Early access features',
        owner: ['feature-flags'],
        label: 'feature/feature-flags',
    },
    endpoints: {
        feature: 'Endpoints',
        owner: ['data-modeling'],
    },
    'engineering-analytics': {
        feature: 'Engineering analytics',
        owner: ['developer-experience'],
        notes: 'CI costs, run times, flaky tests, merge times, and reverted pull requests by team.',
        label: false,
    },
    'error-tracking': {
        feature: 'Error tracking',
        owner: ['error-tracking'],
    },
    experimentation: {
        feature: 'Experiments',
        owner: ['experiments'],
        label: ['experiments/new-engine', 'experiments/no-code'],
    },
    'feature-flags': {
        feature: 'Feature flags',
        owner: ['feature-flags'],
    },
    'github-integration': {
        feature: 'GitHub integration',
        owner: ['self-driving'],
    },
    'group-analytics': {
        feature: 'Group analytics',
        owner: ['analytics'],
    },
    'health-alerts': {
        feature: 'Health alerts',
        owner: ['growth'],
        label: 'feature/health-alerts',
    },
    heatmaps: {
        feature: 'Heatmaps',
        owner: ['analytics'],
    },
    'hog-harness': {
        feature: 'Hog harness',
        owner: ['agent-infrastructure'],
        label: 'feature/hog-harness',
    },
    hoglint: {
        feature: 'Hoglint',
        owner: ['developer-experience'],
        notes: 'Checks product boundaries in Python and Django. Hoglint Explorer shows dependencies and existing violations.',
        label: false,
    },
    hogql: {
        feature: 'HogQL',
        owner: ['data-tools'],
        label: 'feature/dashboards',
    },
    ingestion: {
        feature: 'Ingestion',
        owner: ['ingestion'],
        label: 'feature/team-ingestion',
    },
    insights: {
        feature: 'Insights',
        owner: ['analytics'],
        notes: 'Trends, funnels, retention, paths, stickiness, and lifecycle. Includes the insight editor, the saved insights list, the actors modal, and the data table.',
        label: [
            'feature/insights',
            'feature/funnels',
            'feature/retention',
            'feature/paths',
            'feature/saved-insights',
            'feature/data-table',
        ],
    },
    integrations: {
        feature: 'Integrations',
        owner: ['workflows'],
        label: 'feature/integrations',
    },
    'internal-messaging': {
        feature: 'Internal messaging (email, notifications)',
        owner: ['platform-features'],
        label: 'feature/notifications',
    },
    'live-events': {
        feature: 'Live events',
        owner: ['clickhouse'],
        label: false,
    },
    'local-development': {
        feature: 'Local development (hogli, devboxes)',
        owner: ['developer-experience'],
        notes: 'Flox, phw worktrees, hogli watch, local sandboxes, PR previews, and devbox integrations with Coder and Hogland.',
        label: 'local-dev',
    },
    phrocs: {
        feature: 'phrocs',
        owner: ['developer-experience'],
        notes: 'Terminal UI and MCP server for managing local services and reading their logs.',
        label: false,
    },
    loops: {
        feature: 'Loops',
        owner: ['surfaces'],
        label: false,
    },
    'managed-migrations': {
        feature: 'Managed migrations',
        owner: ['ingestion'],
    },
    'marketing-analytics': {
        feature: 'Marketing analytics',
        owner: ['analytics'],
    },
    'mcp-analytics': {
        feature: 'MCP analytics',
        owner: ['mcp-analytics'],
        label: 'feature/mcp-analytics',
    },
    'mcp-server': {
        feature: 'MCP server',
        owner: ['context-and-mcp'],
        label: 'feature/mcp',
    },
    'mcp-store': {
        feature: 'MCP store',
        owner: ['context-and-mcp'],
        label: false,
    },
    'mobile-app': {
        feature: 'Mobile app',
        owner: ['mobile-app'],
        label: false,
    },
    notebooks: {
        feature: 'Notebooks',
        owner: ['data-tools'],
        label: 'feature/notebooks',
    },
    oauth: {
        feature: 'OAuth',
        owner: ['platform-features', 'growth'],
        label: 'feature/oauth',
        notes: (
            <>
                Growth owns all of the OAuth Applications + marketplace integrations around it. Platform features owns
                the concept of authentication.
            </>
        ),
    },
    onboarding: {
        feature: 'Onboarding',
        owner: ['growth'],
    },
    'organization-management-deletion': {
        feature: 'Organization Management & Deletion',
        owner: ['platform-features'],
    },
    permissions: {
        feature: 'Permissions and access control',
        owner: ['platform-features'],
        label: 'feature/permissions',
    },
    persons: {
        feature: 'Persons',
        owner: ['ingestion'],
    },
    'persons-view': {
        feature: 'Persons and person profiles',
        owner: ['analytics'],
        notes: 'The persons list and person profile pages. Ingestion owns the person data model.',
        label: 'feature/persons',
    },
    'pipeline-transformations': {
        feature: 'Pipeline transformations',
        owner: ['ingestion'],
        label: 'feature/pipelines',
    },
    'pipeline-destinations': {
        feature: 'Pipeline destinations',
        owner: ['workflows'],
        label: 'feature/cdp',
    },
    'pipeline-sources': {
        feature: 'Pipeline sources',
        owner: ['warehouse-pipelines'],
        label: 'feature/pipelines',
    },
    platform: {
        feature: 'Platform (US + EU)',
        owner: ['cloud-foundations', 'cloud-platform'],
        label: 'feature/platform',
    },
    'platform-add-ons': {
        feature: 'Platform add-ons',
        owner: ['platform-features'],
        notes: <>Boost, Scale, and Enterprise, including their adoption and growth</>,
        label: false,
    },
    'PostHog.com': {
        feature: 'PostHog.com',
        owner: ['website'],
        label: false,
        notes: (
            <>
                Website owns conversion from PostHog.com visits to the signup page. Growth can make suggestions and
                requests here, and those get more weight than requests from other teams.
            </>
        ),
    },
    'posthog-ai': {
        feature: 'PostHog AI platform',
        owner: ['surfaces'],
        label: 'feature/posthog-ai',
    },
    'posthog-code': {
        feature: 'PostHog Desktop',
        owner: ['surfaces'],
        label: 'feature/posthog-code',
    },
    phlower: {
        feature: 'Phlower',
        owner: ['developer-experience'],
        notes: 'Celery task monitoring and failure diagnosis.',
        label: false,
    },
    postpile: {
        feature: 'PostPile',
        owner: ['developer-experience'],
        notes: 'GitHub pull request inbox for macOS.',
        label: false,
    },
    postmono: {
        feature: 'PostMono',
        owner: ['developer-experience'],
        notes: 'Selects backend tests and uses dependency data to assign merge queue lanes.',
        label: false,
    },
    'posthog-commands': {
        feature: 'PostHog commands',
        owner: ['developer-experience'],
        notes: (
            <>
                <code>@posthog</code> commands from PR comments and Slack mentions.
            </>
        ),
        label: false,
    },
    'posthog-review': {
        feature: 'PostHog Review',
        owner: ['developer-experience'],
        notes: 'ReviewHog reviews pull requests, checks later pushes, and runs deeper reviews when needed.',
        label: false,
    },
    'pr-assets': {
        feature: 'Pull request screenshots and videos',
        owner: ['developer-experience'],
        notes: 'gh-pr-assets, hogli pr:upload-image, and hogli pr:upload-video.',
        label: false,
    },
    'project-homepage': {
        feature: 'Project homepage',
        owner: ['platform-ux'],
        label: 'feature/home',
    },
    'project-secret-api-keys': {
        feature: 'Project secret API keys',
        owner: ['platform-features'],
        notes: (
            <>
                <TeamMember name="Jovan Sakovic" /> is the point owner.
            </>
        ),
        label: false,
    },
    'prompt-management': {
        feature: 'Prompt management',
        owner: ['experiments'],
        notes: 'Prompt versioning, labels, configuration, and prompt A/B testing.',
        label: 'feature/prompt-management',
    },
    'property-filters': {
        feature: 'Property filters',
        owner: ['platform-ux'],
        label: 'feature/filters',
    },
    qaas: {
        feature: 'Queries as a Service',
        owner: ['data-tools'],
        label: 'feature/qaas',
    },
    'query-performance': {
        feature: 'Query performance',
        owner: ['query-performance'],
        label: 'feature/insights',
    },
    'quota-limiting': {
        feature: 'Quota limiting',
        owner: ['billing', 'platform-features'],
        label: false,
    },
    'realtime-cohort-calculations': {
        feature: 'Real-time cohort calculations',
        owner: ['feature-flags'],
        label: false,
    },
    replay: {
        feature: 'Replay',
        owner: ['replay'],
    },
    'repo-tooling': {
        feature: 'Repository tooling for developers and agents',
        owner: ['developer-experience'],
        notes: 'AGENTS.md, repo skills, hogli ci:preflight, and hogli ci:insights.',
        label: false,
    },
    'reverse-proxy': {
        feature: 'Reverse proxy',
        owner: ['platform-features'],
        label: 'feature/reverse-proxy',
    },
    'revenue-analytics': {
        feature: 'Revenue analytics',
        owner: ['analytics'],
        notes: 'Includes revenue events and sources, base currency, and exchange rates.',
        label: ['feature/revenue-analytics', 'feature/revenue-data-management'],
    },
    sdks: {
        feature: 'SDKs & client libraries',
        owner: ['client-libraries'],
        notes: (
            <>
                Shared responsibility, with features owned by the relevant small team, or try{' '}
                <PrivateLink url="https://posthog.slack.com/archives/C04MZFDA5KK">
                    #support-client-libraries
                </PrivateLink>
                . There is an engineer assigned to SDK support on a rotating schedule. Check the{' '}
                <PrivateLink url="https://app.incident.io/posthog/on-call/schedules/01K8WVCP2MD6JK1TEGAK97450S">
                    incident.io schedule
                </PrivateLink>
                .
            </>
        ),
        label: ['feature/libraries', 'feature/mobile'],
    },
    scouts: {
        feature: 'Scouts',
        owner: ['self-driving'],
        label: false,
    },
    search: {
        feature: 'Search',
        owner: ['platform-ux'],
        label: false,
    },
    security: {
        feature: 'Security',
        owner: ['security'],
        notes: <>It's every team's job to consider and react to security issues.</>,
    },
    'self-hosting': {
        feature: 'Self-hosting',
        owner: ['cloud-foundations', 'cloud-platform'],
        label: false,
    },
    'sentry-integration': {
        feature: 'Sentry integration',
        owner: ['error-tracking'],
        label: 'feature/error-tracking',
    },
    sessions: {
        feature: 'Sessions',
        owner: ['analytics'],
        notes: 'The sessions table, session properties, and channel attribution.',
        label: false,
    },
    'session-summaries': {
        feature: 'Session summaries',
        owner: ['replay'],
        label: 'feature/session-summaries',
    },
    signals: {
        feature: 'Inbox',
        owner: ['self-driving'],
        label: 'feature/signals',
    },
    signup: {
        feature: 'Signup',
        owner: ['growth'],
        label: 'feature/signup',
        notes: (
            <>
                Growth owns everything from the moment someone lands on the signup page, plus every path to signup from
                any surface other than PostHog.com (for example partner integrations and agents). Website owns
                conversion from PostHog.com visits to the signup page.
            </>
        ),
    },
    'skills-store': {
        feature: 'Skills store',
        owner: ['context-and-mcp'],
        label: false,
    },
    'slack-app': {
        feature: 'Slack app',
        owner: ['surfaces'],
        label: 'feature/slack-app',
    },
    'semantic-layer': {
        feature: 'Semantic layer and data catalog',
        owner: ['data-modeling'],
        label: false,
    },
    settings: {
        feature: 'Settings structure (personal & project)',
        owner: ['platform-ux'],
        notes: <>All teams manage their own settings</>,
        label: 'feature/settings',
    },
    'source-maps': {
        feature: 'Source maps',
        owner: ['error-tracking'],
    },
    'sql-editor': {
        feature: 'SQL editor',
        owner: ['data-tools'],
    },
    'sql-insights': {
        feature: 'SQL insights',
        owner: ['analytics'],
        notes: 'The SQL insight type and its variables. Data tools owns the SQL editor.',
        label: 'feature/variables',
    },
    sizeberg: {
        feature: 'SizeBerg',
        owner: ['developer-experience'],
        notes: 'Estimates the disk space you can reclaim from worktrees, dependencies, and build caches on macOS.',
        label: false,
    },
    sso: {
        feature: 'SSO',
        owner: ['platform-features'],
        label: false,
    },
    stamphog: {
        feature: 'Stamphog',
        owner: ['developer-experience'],
        notes: (
            <>
                PR approvals, reviewer requests, and owner approval checks. The change prover verifies eligible changes.
                See{' '}
                <Link to="/handbook/engineering/how-we-review#enabling-stamphog-on-a-repo">
                    Enabling Stamphog on a repo
                </Link>
                .
            </>
        ),
        label: false,
    },
    subscriptions: {
        feature: 'Subscriptions',
        owner: ['analytics'],
    },
    support: {
        feature: 'Support',
        owner: ['conversations'],
    },
    surveys: {
        feature: 'Surveys',
        owner: ['conversations'],
    },
    exports: {
        feature: 'Exports',
        owner: ['analytics'],
        notes: 'CSV and XLSX exports, and PNG and PDF renders.',
        label: 'feature/table-exports',
    },
    'insight-alerts': {
        feature: 'Insight alerts',
        owner: ['analytics'],
        notes: 'Alerts on insights and the alerts list. APM owns the alerting platform.',
        label: 'feature/alerts',
    },
    pulse: {
        feature: 'Pulse',
        owner: ['analytics'],
        label: false,
    },
    'sharing-and-embedding': {
        feature: 'Sharing and embedding',
        owner: ['analytics'],
        notes: 'Shared links, embeds, exported pages, and the Terraform export.',
        label: 'feature/sharing-configurations',
    },
    tasks: {
        feature: 'Tasks',
        owner: ['agent-infrastructure'],
        label: 'feature/tasks',
    },
    'taxonomic-filters': {
        feature: 'Taxonomic filters',
        owner: ['platform-ux'],
    },
    toolbar: {
        feature: 'Toolbar',
        owner: ['growth'],
    },
    'usage-reports': {
        feature: 'Usage reports',
        owner: ['billing', 'platform-features'],
        label: false,
    },
    'warehouse-properties': {
        feature: 'Warehouse properties',
        owner: ['data-modeling'],
        notes: 'Syncs tables and materialized views to person or group properties.',
        label: false,
    },
    'visual-review': {
        feature: 'Visual review',
        owner: ['developer-experience'],
        notes: 'Screenshot comparisons on PRs, baseline approvals, and Storybook quarantine.',
        label: false,
    },
    'vscode-extension': {
        feature: 'VS Code extension',
        owner: ['growth'],
        label: 'feature/vscode-extension',
    },
    'web-analytics': {
        feature: 'Web analytics',
        owner: ['analytics'],
        notes: 'Includes web vitals, path cleaning, and CSP reporting.',
        label: ['feature/web-analytics', 'feature/path-cleaning', 'feature/csp-tracking'],
    },
    'webhook-ingress-egress': {
        feature: 'Shared webhook ingress and outbound requests',
        owner: ['developer-experience'],
        notes: 'Webhook routing, egress domains, and GitHub API rate limits. Product teams own their integrations.',
        label: false,
    },
    'webhook-delivery': {
        feature: 'Webhook delivery service',
        owner: ['workflows'],
        label: 'feature/pipelines',
    },
    'weekly-digest': {
        feature: 'Weekly digest',
        owner: ['growth'],
    },
    workflows: {
        feature: 'Workflows',
        owner: ['workflows'],
        label: 'feature/workflows',
    },
    wizard: {
        feature: 'Wizard',
        owner: ['wizard-and-docs'],
        notes: (
            <>
                Wizard and docs owns the wizard platform, agent library, and TUI wizard. Product teams own the programs
                for their products. See <Link to="/handbook/wizard-and-docs/wizard#who-owns-what">who owns what</Link>.
            </>
        ),
    },
    'wizard-app-handoffs': {
        feature: 'Wizard (app handoffs)',
        owner: ['wizard-and-docs', 'growth'],
        notes: (
            <>
                Moving a task between the wizard and the PostHog app, so users can start in one and finish in the other.
                For example, the wizard finds a data warehouse source and the user finishes creating it in the app.
            </>
        ),
        label: false,
    },
    'wizard-cloud': {
        feature: 'Wizard (cloud in-app)',
        owner: ['growth'],
        notes: (
            <>
                The wizard running in our cloud, started from inside the PostHog app. It does point implementations,
                such as adding a new product, and shows cross-sell and upgrade opportunities.
            </>
        ),
        label: false,
    },
    'wizard-headless-cli': {
        feature: 'Wizard (headless CLI)',
        owner: ['growth'],
        notes: <>A version of the wizard without the TUI, so any coding agent can run it.</>,
        label: false,
    },
    'wizard-migration': {
        feature: 'Wizard (migration)',
        owner: ['forward-deployed-engineering'],
        notes: <>A wizard program that moves a customer to PostHog from a competitor.</>,
        label: false,
    },
}

export const useFeatureOwnership = ({ teamSlug }: { teamSlug?: string } = {}): { features: Feature[] } => {
    const features = Object.entries(FEATURE_DATA).reduce((acc, [key, feature]) => {
        const featureWithSlug: Feature = {
            ...feature,
            slug: key,
            label: feature.label !== undefined ? feature.label : `feature/${slugify(feature.feature)}`,
        }

        return {
            ...acc,
            [key]: featureWithSlug,
        }
    }, {} as Record<string, Feature>)

    const filteredFeatures = useMemo(() => {
        const sortedFeatures = Object.values(features).sort((a, b) => a.feature.localeCompare(b.feature))
        if (!teamSlug) {
            return sortedFeatures
        }
        return sortedFeatures.filter((feature) => feature.owner.includes(teamSlug))
    }, [teamSlug])

    return {
        features: filteredFeatures,
    }
}
