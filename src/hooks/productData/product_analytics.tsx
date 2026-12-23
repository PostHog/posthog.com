import React from 'react'
import {
    IconChat,
    IconCheckCircle,
    IconCode,
    IconConfetti,
    IconCorrelationAnalysis,
    IconCursorClick,
    IconDatabase,
    IconEye,
    IconFunnels,
    IconGraph,
    IconInfo,
    IconList,
    IconMagic,
    IconMessage,
    IconPieChart,
    IconRetention,
    IconRocket,
    IconSparkles,
    IconTrends,
} from '@posthog/icons'
import { MAX_PRODUCT_ANALYTICS, MILLION, TEN_MILLION } from 'components/Pricing/pricingLogic'
import { features } from './product_analytics/features'
import { applications, keyFeatures } from './product_analytics/slides'
import ProductAnalyticsVisual from 'components/Products/ProductHero/ProductAnalytics'
import {
    ProductAnalyticsCLIDemo,
    ProductAnalyticsMCPReply,
    ProductAnalyticsSlackReply,
    ProductAnalyticsWebDemo,
} from 'components/Products/Demos/ProductAnalytics'
import {
    CorrelationChart,
    FunnelChart,
    RetentionChart,
    SQLResult,
    TrendChart,
} from 'components/Products/AskPostHog/ProductAnalytics'
import { getTool } from '../../data/tools'
import { Emphasis } from 'components/UI/Emphasis'
import { StepLink } from 'components/Products/HowItWorks'
import { SOURCES_URL } from 'components/Home/DataStory/sourceCount'
import { PRODUCT_COLORS } from 'constants/productColors'
import hedgehogChartPng from 'hoggies/chart.png'
import hedgehogIpadPng from 'hoggies/ipad.png'

export const productAnalytics = {
    ...getTool('product_analytics'),
    Icon: IconGraph,
    type: 'product_analytics',
    categoryName: 'Analytics',
    teamSlug: 'analytics',
    forumTag: 'product-analytics',
    pocketGuideVolume: 'product-analytics',
    // Product Analytics has a learning hub, separate from the story reader.
    learnHub: true,
    color: PRODUCT_COLORS.product_analytics,
    colorSecondary: 'sky-blue',
    wizardSupport: true,
    shortDescription: 'Understand how people use your product',
    pricingDescription:
        'Product analytics is billed on events captured – pageviews, clicks, custom events, and everything autocapture picks up. You get 1 million events free every month.',
    seo: {
        title: 'Product Analytics – Funnels, retention, and paths | PostHog',
        description:
            'Track funnels, retention, user paths, and feature adoption with Product Analytics. Autocapture events, query with SQL, and get 1M events free monthly.',
        image: 'https://res.cloudinary.com/dmukukwp6/image/upload/product_analytics_d5ab5a02cb.jpg',
    },
    /**
     * Sections rendered on the Product surface (`/product-analytics`). Each entry
     * resolves to a section template via `templateRegistry[item.template ?? item.slug]`,
     * so the slug doubles as the lookup key when no explicit `template` is set.
     * `props` is passed straight to the resolved section component (used here to
     * feed the carousel templates their slide arrays).
     */
    productMenu: [
        {
            slug: 'overview',
            name: 'Overview',
            icon: <IconEye className="size-4" />,
        },
        {
            slug: 'eli5',
            name: 'What does it do?',
            hideFromNav: true,
            group: 'divided',
            icon: <IconInfo className="size-4" />,
        },
        {
            slug: 'use-cases',
            name: 'Who is it for?',
            hideFromNav: true,
            group: 'divided',
            icon: <IconMagic className="size-4" />,
        },
        {
            slug: 'applications',
            name: 'How do I use it?',
            group: 'divided',
            icon: <IconCursorClick className="size-4" />,
            props: { slides: applications },
        },
        {
            slug: 'key-features',
            name: 'Key features',
            group: 'divided',
            icon: <IconSparkles className="size-4" />,
            props: { slides: keyFeatures },
        },
        {
            slug: 'ask-anything',
            name: 'AI prompts',
            group: 'divided',
            icon: <IconChat className="size-4" />,
        },
        {
            slug: 'installation',
            name: 'Install',
            group: 'divided',
            icon: <IconCode className="size-4" />,
        },
        {
            slug: 'feature-comparison',
            name: 'Feature comparison',
            group: 'divided',
            icon: <IconList className="size-4" />,
        },
        { slug: 'community', name: 'Questions?', group: 'divided', icon: <IconMessage className="size-4" /> },
        { slug: 'pairs-with', name: 'Pairs with...', hideFromNav: true, icon: <IconConfetti className="size-4" /> },
        { slug: 'getting-started', name: 'Get started', group: 'divided', icon: <IconRocket className="size-4" /> },
    ],
    /**
     * Sections rendered on the Pricing surface (`/product-analytics/pricing`).
     * Same shape as `productMenu`.
     */
    pricingMenu: [
        { slug: 'plans', name: 'Plans', icon: <IconCheckCircle className="size-4" /> },
        { slug: 'calculator', name: 'Pricing calculator', icon: <IconPieChart className="size-4" /> },
        { slug: 'comparison-summary', name: 'PostHog vs...', icon: <IconList className="size-4" /> },
        // Hidden footer CTA rendered at the bottom of the Pricing surface.
        { slug: 'pricing-cta', name: 'Get started', hideFromNav: true },
    ],
    hero: {
        title: (
            <span className="@3xl:whitespace-nowrap @3xl:!text-3xl @5xl:!text-4xl">
                Measure <Emphasis>everything users do</Emphasis> in your product
            </span>
        ),
        description:
            'Product Analytics tracks your key metrics, conversion, retention, and trends, so you never have to guess again.',
        visual: <ProductAnalyticsVisual />,
    },
    webDemo: <ProductAnalyticsWebDemo />,
    slackDemo: { prompt: 'why did signups drop on Tuesday?', reply: <ProductAnalyticsSlackReply /> },
    cliDemo: <ProductAnalyticsCLIDemo />,
    mcpDemo: {
        prompt: 'How many people used the new search this week, by plan?',
        reply: <ProductAnalyticsMCPReply />,
    },
    howItWorks: [
        {
            title: 'Collect the context',
            description: (
                <>
                    You add PostHog to your website or app. Everything a user does, like clicking a button or submitting
                    a form, is logged as an event. Events include properties you can define, like{' '}
                    <code>free_plan_user</code>.
                </>
            ),
            image: 'https://res.cloudinary.com/dmukukwp6/image/upload/step_1_ec91c0d70b.png',
        },
        {
            title: 'Track your key metrics',
            description: (
                <>
                    We build a profile of every user and team that you can query. Ask{' '}
                    <StepLink to="/ai">PostHog AI</StepLink> to build insights and dashboards to track your key metrics,
                    or connect our <StepLink to="/docs/model-context-protocol">MCP</StepLink> to use your agent.
                </>
            ),
            image: 'https://res.cloudinary.com/dmukukwp6/image/upload/step_2_a2507be9c6.png',
        },
        {
            title: 'Give context to your agent',
            description: (
                <>
                    Every insight is context your agent can use. Enable{' '}
                    <StepLink to="/self-driving">Self-driving</StepLink> and PostHog automatically identifies problems
                    and opportunities for you, which you can pass to your agent.
                </>
            ),
            image: 'https://res.cloudinary.com/dmukukwp6/image/upload/step_3_5e1bd9bc02.png',
        },
    ],
    opinions: [
        'Product context in one place',
        'No more flying blind',
        'Ask PostHog anything',
        'No sales call needed to see pricing',
        'One tool replaces dozens',
        'Only pay for what you use',
    ],
    overview: {
        title: 'Product analytics with autocapture',
        description: '"Show me retention for users who completed onboarding"',
        eli5: "Product Analytics turns what people do in your product into answers you can act on. Autocapture tracks pageviews, clicks, and form submissions without extra code. From there you build trends, funnels, retention curves, paths, and SQL queries – then jump straight into the session recordings behind any data point when you need the 'why'.",
        textColor: 'text-white', // tw
    },
    screenshots: {
        overview: {
            src: 'https://res.cloudinary.com/dmukukwp6/image/upload/v1/posthog.com/src/components/Product/ProductAnalytics/images/screenshot-product-analytics.png',
            alt: 'Product analytics screenshot',
            classes: '',
        },
        home: {
            src: 'https://res.cloudinary.com/dmukukwp6/image/upload/screenshot_product_analytics_trend_light_703f700a5b.png',
            srcDark:
                'https://res.cloudinary.com/dmukukwp6/image/upload/screenshot_product_analytics_trend_dark_086dcec4b2.png',
            alt: 'Product analytics screenshot',
        },
        funnelVertical: {
            src: 'https://res.cloudinary.com/dmukukwp6/image/upload/funnel_vertical_light_3909cad637.png',
            srcDark: 'https://res.cloudinary.com/dmukukwp6/image/upload/funnel_vertical_dark_e0854a4c86.png',
            alt: 'Product analytics funnel',
        },
        funnels: {
            src: 'https://res.cloudinary.com/dmukukwp6/image/upload/posthog.com/src/components/Products/Slider/images/funnel-basic.png',
            alt: 'Basic funnel visualization',
        },
        trends: {
            src: 'https://res.cloudinary.com/dmukukwp6/image/upload/posthog.com/src/components/Product/ProductAnalytics/images/screenshot-trend-bar.png',
            alt: 'Trend bar visualization',
        },
        lifecycle: {
            src: 'https://res.cloudinary.com/dmukukwp6/image/upload/posthog.com/src/components/Product/ProductAnalytics/images/screenshot-lifecycle.png',
            alt: 'Lifecycle visualization',
        },
        'user-paths': {
            src: 'https://res.cloudinary.com/dmukukwp6/image/upload/v1710055416/posthog.com/contents/images/docs/user-guides/paths/example-light-mode.png',
            alt: 'User paths visualization',
        },
        retention: {
            src: 'https://res.cloudinary.com/dmukukwp6/image/upload/retention_light_805120c74c.png',
            alt: 'Retention visualization',
        },
        stickiness: {
            src: 'https://res.cloudinary.com/dmukukwp6/image/upload/v1716289464/posthog.com/contents/stickiness-light.png',
            alt: 'Stickiness visualization',
        },
        'sql-editor': {
            src: 'https://res.cloudinary.com/dmukukwp6/image/upload/screenshot_data_warehouse_light_b0cdbebe8f.png',
            alt: 'SQL editor',
        },
        'mcp-analytics': {
            src: 'https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/mcp_dashboard_light_0907967b56.png',
            alt: 'MCP analytics dashboard',
        },
    },
    hog: {
        src: hedgehogChartPng,
        alt: 'A hedgehog presenting a chart',
        footerClasses: 'max-w-[220px]',
        classes: 'absolute bottom-0 right-4 max-w-lg',
    },
    hogs: {
        default: {
            src: 'https://res.cloudinary.com/dmukukwp6/image/upload/steve_hogs_17c7900b07.png',
            alt: 'A hedgehog presenting a chart on stage',
        },
        mobileHog: {
            src: hedgehogChartPng,
            crop: [11, 139, 978, 722],
            alt: 'A hedgehog presenting product analytics findings',
        },
    },
    slider: {
        // LogSlider uses Math.log – min/marks must be > 0 or labels stack at -Infinity.
        marks: [MILLION, TEN_MILLION, MAX_PRODUCT_ANALYTICS],
        min: MILLION,
        max: MAX_PRODUCT_ANALYTICS,
    },
    volume: MILLION,
    worksWith: ['session_replay', 'feature_flags', 'surveys'],
    useCases: {
        rows: [
            [
                'Product Engineers',
                'Check whether what you shipped is being used – and fix drop-off before the next release',
            ],
            [
                'Product Managers',
                'Dig into funnels, retention, and paths to guide roadmap decisions with real usage data',
            ],
            ['Growth Engineers', 'Find conversion leaks, measure experiments, and track activation end to end'],
            ['Founders', 'Monitor KPIs on a shared dashboard without waiting on a data team'],
            ['Support Engineers', 'Pull the events behind a customer report and jump into the matching session replay'],
        ],
    },
    features,
    mcp: {
        title: 'MCP',
        headline: 'Analyze product usage from your editor',
        description:
            'Query trends, funnels, retention, and usage metrics from Claude Code, Codex, Grok Build, VS Code, or any MCP-compatible agent.',
    },
    installation: {
        title: 'Install',
        headline: 'Install',
        description:
            'Autocapture works out of the box on web. Add an SDK for mobile or backend when you need custom events.',
        productSlug: 'product-analytics',
        categories: ['web', 'mobile', 'backend-languages', 'backend-frameworks'],
    },
    postHogOnPostHog: {
        title: 'How PostHog uses Product Analytics',
        benefits: [
            {
                title: 'Track metrics',
                description: 'and monitor feature usage trends',
            },
            {
                title: 'Understand user behavior',
                description: 'by analyzing funnels and retention',
            },
            {
                title: 'Identify opportunities',
                description: 'by filtering based on drop-offs and conversion rates',
            },
            {
                title: 'Find out when things change',
                description: 'by setting up dashboards and alerts',
            },
            {
                title: 'Make data-driven decisions',
                description: 'by linking insights to session replays',
            },
        ],
    },
    questions: [
        {
            question: 'How do I calculate new vs returning users?',
            url: '/tutorials/track-new-returning-users',
        },
        {
            question: "What's my churn rate? / How can I reduce churn?",
            url: '/tutorials/churn-rate',
        },
        {
            question: 'What features have the highest churn?',
            url: '/tutorials/churn-rate#lifecycle-charts',
        },
        {
            question: 'Which of my features increase user retention?',
            url: '/tutorials/feature-retention',
        },
        {
            question: 'How do I track ad conversion?',
            url: '/tutorials/performance-marketing#tracking-conversion-from-traffic-to-signups',
        },
        {
            question: 'How can I find my power users? / What are my power users doing differently?',
            url: '/tutorials/power-users#identifying-your-power-user',
        },
        {
            question: 'Where do my users spend the most time on?',
            url: '/tutorials/session-metrics',
        },
        {
            question: 'How do I get insights about my data using regex?',
            url: '/tutorials/regex-basics',
        },
        {
            question: 'How are changes improving my activation flow?',
            url: '/tutorials/explore-insights-session-recordings#watching-users-through-funnels',
        },
        {
            question: 'How do far are my users scrolling down my app?',
            url: '/tutorials/scroll-depth',
        },
        {
            question: 'How to I track performance marketing?',
            url: '/tutorials/performance-marketing',
        },
        {
            question: 'How many users return to use my product each day?',
            url: '/tutorials/track-new-returning-users#calculating-returning-users',
        },
        {
            question: 'How many users return to use my product each week?',
            url: '/tutorials/track-new-returning-users',
        },
    ],
    comparison: {
        summary: {
            them: [
                {
                    title: 'You want to use your own warehouse like Snowflake',
                },
                {
                    title: 'You need something extremely simple',
                    subtitle: 'Just use Web Analytics!',
                    subtitleUrl: '/web-analytics',
                },
            ],
            us: [
                {
                    title: 'Agents can query your analytics and act on it – the context that powers self-driving',
                },
                {
                    title: 'Linking between analytics and other features, so you can jump from a graph to a relevant recording',
                },
                {
                    title: 'Formula mode and SQL access to enable deeper analysis',
                },
                {
                    title: 'Group analytics for teams with B2B customers',
                },
            ],
        },
        companies: [
            {
                name: 'Amplitude',
                key: 'amplitude',
                link: '/compare/posthog-vs-amplitude',
            },
            {
                name: 'Mixpanel',
                key: 'mixpanel',
                link: '/compare/posthog-vs-mixpanel',
            },
            {
                name: 'Heap',
                key: 'heap',
                link: '/compare/posthog-vs-heap',
            },
            {
                name: 'Pendo',
                key: 'pendo',
                link: '/compare/posthog-vs-pendo',
            },
            {
                name: 'Statsig',
                key: 'statsig',
                link: '/compare/posthog-vs-statsig',
            },
            {
                name: 'PostHog',
                key: 'posthog',
            },
        ],
        rows: ['product_analytics'],
        excluded_sections: ['platform.integrations'],
        require_complete_data: true,
    },
    pairsWith: [
        {
            slug: 'session-replay',
            description:
                'Jump into a playlist of session recordings directly from any point in a graph, or segment of a funnel',
        },
        {
            slug: 'feature-flags',
            description: "See which feature flags are enabled for a user's session",
        },
        {
            slug: 'experiments',
            description:
                'Generate a playlist of recordings limited to an A/B test or specific group within a multivariate experiment.',
        },
    ],
    ai: {
        image: hedgehogIpadPng,
        imageAlt: 'A hedgehog reading insights on an iPad',
        intro: 'Ask PostHog AI to answer product questions, build insights, and write SQL.',
        mcpFeatures: ['product_analytics', 'insights', 'sql', 'dashboards'],
        groups: [
            {
                title: 'Trends & usage',
                tool: 'query-trends',
                prompts: [
                    "What's our most popular feature?",
                    'Show daily active users for the last 30 days, broken down by plan',
                    'Why did sign-ups drop 12% last Tuesday?',
                    'Which features do my power users engage with most?',
                ],
            },
            {
                title: 'Funnels',
                tool: 'query-funnel',
                prompts: [
                    'Build a funnel from landing page to paid conversion, broken down by marketing source',
                    'Which events have the highest drop-off rate in the past 7 days?',
                    'Where do users drop off between signup and project_created?',
                    'Show me people who reached checkout but never purchased',
                ],
            },
            {
                title: 'Retention',
                tool: 'query-retention',
                prompts: [
                    'Build a retention curve to track user retention over time',
                    "Show weekly retention for users who completed onboarding vs those who didn't",
                    'Which features correlate with higher day-7 retention?',
                    "What's our churn rate for users who signed up last month?",
                ],
            },
            {
                title: 'Build & save',
                tool: 'insight-create',
                prompts: [
                    'Create a trend showing daily active users broken down by plan, then save it to a dashboard',
                    'Build a dashboard for onboarding activation metrics',
                    'Save a funnel from signup to paid as an insight named Activation',
                ],
            },
            {
                title: 'SQL',
                tool: 'execute-sql',
                prompts: [
                    'Write HogQL for unique users who triggered signup_completed but not project_created',
                    'Query the top 10 events by volume this week',
                    'Join person properties with event data to list enterprise accounts that churned',
                ],
            },
        ],
        // "Ask PostHog" section on /product-analytics.
        examples: {
            intro: (
                <>
                    Find out what's changing in your product using data from{' '}
                    <StepLink to={SOURCES_URL}>1,400+ sources</StepLink>.
                </>
            ),
            chats: [
                {
                    topic: 'funnels',
                    icon: <IconFunnels />,
                    feature: features.funnels,
                    color: 'yellow',
                    prompt: 'Where do users drop off between signup and project_created?',
                    answer: '59% of signups never create a project. The biggest drop is between verifying their email and finishing onboarding.',
                    explanation: 'Funnels show where people get stuck in a flow, so you know which step to fix first.',
                    docsUrl: '/docs/product-analytics/funnels',
                    visual: <FunnelChart />,
                    followUps: {
                        Filtering: {
                            question: 'Can I filter a funnel?',
                            answer: 'Yes. Filter one step or the whole funnel by a person property, an event property, a group, or a cohort.',
                        },
                        'Graph types': {
                            question: 'What can a funnel show besides conversion?',
                            answer: 'A funnel can show how people move between steps, how long each step takes, and how the conversion rate changes over time.',
                        },
                        'Step ordering': {
                            question: 'Do the steps have to happen in order?',
                            answer: 'You choose. The steps can happen in sequence, in a strict order with nothing between them, or in any order.',
                        },
                        'Granular controls': {
                            question: 'What else can I control in a funnel?',
                            answer: 'You can set a conversion window, exclude steps, choose how to attribute breakdowns, and see the conversion rate between each pair of steps.',
                        },
                    },
                },
                {
                    topic: 'trends',
                    icon: <IconTrends />,
                    feature: features.trends,
                    color: 'blue',
                    prompt: 'Why did sign-ups drop 12% last Tuesday?',
                    answer: "The drop is all from mobile Safari. Signups from every other browser held steady, and Tuesday's release changed the mobile signup form.",
                    explanation:
                        'Trends plot any event over time, and you can break them down by any property to find the cause.',
                    docsUrl: '/docs/product-analytics/trends/overview',
                    visual: <TrendChart />,
                    followUps: {
                        Trends: {
                            question: 'What can I plot on a trend?',
                            answer: 'Any event over time, such as a feature being used. You can plot more than one series on a graph, and do math with them.',
                        },
                        'Advanced filtering': {
                            question: 'How much can I filter a trend?',
                            answer: 'Add as many filters as you need, or break down by any event, person, or group property, with AND and OR logic.',
                        },
                        'Breakout tables': {
                            question: 'Can I see a trend as a table?',
                            answer: 'Yes. Break out a trend by any event property to get a table with a row for each value.',
                        },
                        Sampling: {
                            question: 'What if a query is slow?',
                            answer: 'Turn on sampling to speed up long queries across large datasets in one click.',
                        },
                    },
                },
                {
                    topic: 'retention',
                    icon: <IconRetention />,
                    feature: features.retention,
                    color: 'lime',
                    prompt: "Show weekly retention for users who completed onboarding vs those who didn't",
                    answer: 'Users who finish onboarding are 3× more likely to still be active in week 4: 42% compared to 14%.',
                    explanation:
                        'Retention shows how many people come back after their first visit, split by any cohort.',
                    docsUrl: '/docs/product-analytics/retention',
                    visual: <RetentionChart />,
                    followUps: {
                        'Cohort analysis': {
                            question: 'Can I compare retention between groups?',
                            answer: 'Yes. Compare retention rates between any cohorts of users.',
                        },
                        'Time-based tracking': {
                            question: 'What time periods can retention use?',
                            answer: 'Track retention by hour, day, week, or month.',
                        },
                        'First-time vs recurring': {
                            question: 'Does retention only count first-time users?',
                            answer: 'No. Measure retention for first-time users, or for recurring users each time they come back.',
                        },
                        'Detailed breakdowns': {
                            question: 'Can I break retention down?',
                            answer: 'Yes. Break down retention by any user property or segment.',
                        },
                    },
                },
                {
                    topic: 'correlation',
                    icon: <IconCorrelationAnalysis />,
                    color: 'purple',
                    prompt: 'Which features correlate with higher day-7 retention?',
                    answer: 'Inviting a teammate in the first week is the strongest signal. Those users are 2.4× more likely to be active on day 7.',
                    explanation:
                        'PostHog AI compares the people who stay with the people who leave, and finds the actions that differ.',
                    docsUrl: '/docs/product-analytics/retention',
                    visual: <CorrelationChart />,
                },
                {
                    topic: 'SQL',
                    icon: <IconDatabase />,
                    feature: features.sql_editor,
                    color: 'coral',
                    prompt: 'Write HogQL for unique users who triggered signup_completed but not project_created',
                    answer: '4,812 users completed signup but never created a project. Here is the query:',
                    explanation:
                        'Write SQL against your events, persons, and any connected data source, or let PostHog AI write it for you.',
                    docsUrl: '/docs/sql',
                    visual: <SQLResult />,
                    followUps: {
                        'Write custom queries': {
                            question: 'What data can I query?',
                            answer: 'Your product data, and any data you bring in from a warehouse. You can join them in one query.',
                        },
                        'Visualize data in tables, trends, charts and more': {
                            question: 'Can I chart the results?',
                            answer: 'Yes. Show results as a table, a trend, or a chart, and set the colors, goals, scales, and legend.',
                        },
                        'Get help writing SQL': {
                            question: "What if I don't know SQL?",
                            answer: 'Ask PostHog AI. It knows your data and can write the query for you.',
                        },
                    },
                },
            ],
        },
    },
    presenterNotes: {
        overview:
            "<strong>Presenter notes:</strong> Product analytics tells you what's happening in your product. PostHog is different than others because every product we build is natively integrated. This means you can jump from a graph to a session recording to visually see why something happened. Plus we use autocapture, which tracks every click and pageview automatically. No more realizing you forgot to track something important – you can define events retroactively (we call these 'actions').",
        features:
            "<strong>Funnels:</strong> Shows where users drop off. What's different: Jump directly from any funnel step to watch those exact users' session recordings.<br /><br /><strong>Graph & trends:</strong> Your standard line charts plus formula mode for things like DAU/MAU. Break down by any property. Built-in sampling for when you have billions of events.<br /><br /><strong>Lifecycle:</strong> See who's new, returning, dormant, or coming back. Tells you if you're churning users as fast as you're getting them. Click any segment to dig deeper.<br /><br /><strong>User Paths:</strong> See the actual routes users take. Start anywhere, end anywhere. Use wildcards to group similar pages. Great for finding unexpected user behavior.<br /><br /><strong>Retention:</strong> Define what 'return' means for your product. Compare cohorts. Click any data point to see the actual users. Way more flexible than standard retention charts.<br /><br /><strong>Stickiness:</strong> How often users do key actions. Different from retention - this is about depth, not just coming back. Helps you find power users.<br /><br /><strong>Powerful tools & features:</strong><br /><br /><strong>Dashboards:</strong> Unlimited. Real-time. Share publicly or embed. Subscribe via email/Slack.<br /><br /><strong>SQL:</strong> Write queries against your data. No separate data warehouse needed – though it works with yours if you have one, or you can <a href='/warehouse'>use ours</a>.<br /><br /><strong>Autocapture:</strong> Tracks everything automatically. Add custom events when you need them.<br /><br /><strong>Privacy controls:</strong> Mask sensitive data. Block internal users. EU data residency available.<br /><br /><strong>Group analytics:</strong> Track companies, not just users. See how all seat activity rolls up to the entire account level – essential for B2B.",
        answers:
            'These questions come from real users. The cool thing is you can answer them without writing code or bothering engineering. Define churn however you want, find those users, see what they did differently. Then watch their last sessions to understand why they left. Power users? We automatically find who uses features most. Make cohorts, message them differently, whatever you need.',
        pricing:
            "1 million events free every month. Forever. Then it's pay-as-you-go, and the price goes down as you use more. No seat limits - everyone on your team can use it. Anonymous events cost way less than identified ones. Set billing limits so there's no surprises. You see usage in real-time. No annual contracts required.",
        'comparison-summary':
            "Other companies buy tools and try to glue them together. We built everything from scratch to work as one system. Because it's one system, agents can act on your analytics directly – it's not just a dashboard, it's the context that makes your product self-driving. We're also open source, so you can self-host if you want. Our pricing actually makes sense at scale. Basically, we're built by engineers for engineers.",
        'feature-comparison':
            "We don't have everything. No predictive analytics (yet). But what we do have goes deeper than anyone else. Our paths support regex. These details matter when you're trying to actually understand your data, not just make pretty charts.",
        docs: "Engineers write our docs. Not marketing, not technical writers - the people who built the features. So they're actually accurate and cover the weird edge cases you'll hit. We update them constantly based on user questions. Over 100k people read them every month because they're genuinely helpful.",
        'pairs-with':
            "This is where it gets good. See a drop in your funnel? Click to watch those exact users' sessions. Running an A/B test? All your analytics automatically filter by variant. Same user IDs, same properties, same everything. No CSV exports or data matching required.",
        'getting-started':
            "Add one line of code. You're now tracking everything - clicks, pageviews, the works. See data in minutes. As you grow, add custom events or whatever else you need. The whole thing scales with you. And since it's open source, you own your data forever.",
        ai: 'The PostHog MCP server gives your AI coding agent direct access to PostHog analytics. Query trends, funnels, retention, and custom HogQL – all from your code editor.',
    },
}
