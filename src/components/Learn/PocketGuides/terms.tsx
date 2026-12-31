import React from 'react'
import ReactMarkdown from 'react-markdown'

import { InlineCode } from 'components/InlineCode'

import Link from 'components/Link'
import Tooltip from 'components/RadixUI/Tooltip'

import usePostHog from '../../../hooks/usePostHog'

/** Shared definitions grounded in the docs that own each concept. */

export interface TermDefinition {
    /** Display title in the hover card. */
    title: string
    /** A concise definition grounded in the owning docs page. Backticks render inline code. */
    description: string
    /** The docs page that owns this concept; the term itself links there. */
    slug: string
}

export const TERMS = {
    'privacy mode': {
        title: 'Privacy mode',
        description:
            'Omits captured AI message content while retaining usage and timing. Redact personal information in your application when you need to preserve selected input and output content.',
        slug: '/docs/ai-observability/privacy-mode',
    },
    'online evaluations': {
        title: 'Online evaluations',
        description:
            'Evaluations of captured production requests after the AI responds. They score recorded behavior; they do not block delivery of the original answer.',
        slug: '/docs/ai-evals',
    },
    backfill: {
        title: 'Evaluation backfill',
        description:
            'Runs an evaluation against eligible historical requests using its configured filters and sampling. Requests still need the captured information required for a judgment.',
        slug: '/docs/ai-evals#evaluating-past-data',
    },
    dataset: {
        title: 'Dataset',
        description:
            'A collection of saved inputs, expected outcomes, and reference facts that can be reused to test an AI application.',
        slug: '/docs/ai-evals/datasets',
    },
    'offline evaluations': {
        title: 'Offline evaluations',
        description:
            'Run an AI application against saved test cases and evaluate the new answers before release. The application runner executes the requests and reports results to PostHog.',
        slug: '/docs/ai-evals/offline-evals',
    },
    'offline experiment': {
        title: 'Offline evaluation experiment',
        description:
            'A recorded run of an AI application against a dataset revision, with its outputs and evaluation results. This is distinct from a product A/B experiment.',
        slug: '/docs/ai-evals/offline-evals',
    },
    baseline: {
        title: 'Baseline',
        description:
            'The original prompt or application configuration whose outputs are compared with the proposed change.',
        slug: '/docs/ai-evals/offline-evals',
    },
    scorer: {
        title: 'Scorer',
        description:
            'Defines an evaluation result\u2019s data type and passing rule. The runner performs the evaluation and reports a result using that scorer.',
        slug: '/docs/ai-evals/offline-evals',
    },
    scorers: {
        title: 'Review scorers',
        description:
            'Reusable questions and result fields for human trace reviews. A reviewer supplies these judgments; they are not automatic evaluations.',
        slug: '/docs/ai-observability/trace-reviews',
    },
    'dataset revision': {
        title: 'Dataset revision',
        description:
            'A preserved version of a dataset\u2019s test cases. Use the same revision when comparing runs so changed test data cannot explain a different result.',
        slug: '/docs/ai-evals/datasets',
    },
    playground: {
        title: 'Playground',
        description:
            'A PostHog workspace for trying prompt and model changes with captured inputs and comparing the resulting answers.',
        slug: '/docs/experiments/playground',
    },
    'regression test': {
        title: 'Regression test',
        description: 'A saved test that verifies previously working behavior still works after a change.',
        slug: '/docs/ai-evals/offline-evals',
    },
    'prompt version': {
        title: 'Prompt version',
        description:
            'A preserved revision of a managed prompt and its configuration. Verify the version used by the application, not only the version saved in PostHog.',
        slug: '/docs/prompt-management',
    },
    'prompt reference': {
        title: 'Prompt reference',
        description: 'Includes the content of another managed prompt, such as a shared policy, inside a prompt.',
        slug: '/docs/prompt-management',
    },
    'template variable': {
        title: 'Template variable',
        description: 'A named placeholder filled with a supplied value when a prompt is rendered.',
        slug: '/docs/prompt-management',
    },
    'input token': {
        title: 'Input tokens',
        description:
            'Units of model input, including the question, instructions, tool results, and conversation history.',
        slug: '/docs/ai-observability/generations',
    },
    'output token': {
        title: 'Output tokens',
        description: 'Units of output generated by a model while producing its answer.',
        slug: '/docs/ai-observability/generations',
    },
    'cost per trace': {
        title: 'Cost per trace',
        description:
            'Recorded cost of the model calls within one request. Sum underlying generation costs once, without also adding a trace total that includes them.',
        slug: '/docs/ai-observability/calculating-costs',
    },
    'cost per ai session': {
        title: 'Cost per AI session',
        description: 'Recorded model-call cost across the related requests in one AI conversation.',
        slug: '/docs/ai-observability/calculating-costs',
    },
    latency: {
        title: 'Latency',
        description:
            'Elapsed time for a recorded operation. A trace separates time in tool work from time in model calls.',
        slug: '/docs/ai-observability/traces',
    },
    cache: {
        title: 'Prompt cache',
        description:
            'A provider\u2019s reuse of previously processed model input. Recorded cache usage helps explain input processing and cost.',
        slug: '/docs/ai-observability/calculating-costs',
    },
    attribution: {
        title: 'Attribution',
        description:
            'The matching conditions and time window used to connect an outcome to an earlier recommendation or interaction.',
        slug: '/docs/product-analytics/funnels',
    },
    'review queue': {
        title: 'Review queue',
        description: 'A collection of captured traces set aside for human review using defined review questions.',
        slug: '/docs/ai-observability/trace-reviews',
    },
    patterns: {
        title: 'Patterns',
        description:
            'Groups of similar AI traces or generations, with volume, cost, and latency to help find recurring topics and problems.',
        slug: '/docs/ai-observability/patterns',
    },
    'test runner': {
        title: 'Test runner',
        description:
            'A program that runs saved inputs through the AI application and its tools, evaluates new outputs, and reports results.',
        slug: '/docs/ai-evals/offline-evals',
    },
    'prompt injection': {
        title: 'Prompt injection',
        description:
            'Untrusted content that tries to override the instructions an AI application is supposed to follow.',
        slug: '/docs/ai-evals',
    },
    token: {
        title: 'Token',
        description: 'A unit a model uses to process or generate text. Tokens are not the same as words.',
        slug: '/docs/ai-observability/generations',
    },

    insight: {
        title: 'Insight',
        description: 'An analysis of events and user behavior, such as a trend or funnel.',
        slug: '/docs/product-analytics/insights',
    },
    trend: {
        title: 'Trends',
        description:
            'An insight that shows how often an event happens over time, with an optional breakdown by a property.',
        slug: '/docs/product-analytics/insights',
    },
    'retention insight': {
        title: 'Retention',
        description:
            'Shows how many users return during later periods. You choose a start event and a return event, which can be the same or different.',
        slug: '/docs/product-analytics/retention',
    },
    'product analytics': {
        title: 'Product Analytics',
        description:
            'Answers what people actually do in your product using the events you send to PostHog. Explore trends, funnels, retention, and paths to understand behavior.',
        slug: '/docs/product-analytics',
    },
    'posthog ai': {
        title: 'PostHog AI',
        description:
            'An AI product analyst inside PostHog that can use your project data to answer questions, build insights, and create dashboards.',
        slug: '/docs/posthog-ai',
    },
    'posthog mcp': {
        title: 'PostHog MCP',
        description:
            'A server that connects your AI agent to PostHog so it can inspect project data and work with insights and dashboards from your editor.',
        slug: '/docs/model-context-protocol',
    },
    'ai observability': {
        title: 'AI Observability',
        description:
            'Captures LLM calls, including prompts, responses, tokens, costs, and latency, and connects them into traces so you can investigate how your AI product behaves.',
        slug: '/docs/ai-observability',
    },
    'event property': {
        title: 'Event property',
        description:
            'Additional data attached to an event that describes that particular interaction. Examples include the current page URL or the selected filter value.',
        slug: '/docs/data/events',
    },
    'custom event': {
        title: 'Custom event',
        description:
            'An event you explicitly send from your application, choosing its name, properties, and capture point to describe an interaction you want to measure.',
        slug: '/docs/product-analytics/capture-events',
    },
    action: {
        title: 'Action',
        description:
            'A way of combining related events so you can analyze them in insights and dashboards as if they were a single event.',
        slug: '/docs/data/actions',
    },
    identity: {
        title: 'Identity',
        description:
            'How activity is connected to a person in PostHog. Identifying users lets you follow their behavior across devices and sessions instead of treating each visit as a different person.',
        slug: '/docs/product-analytics/identify',
    },
    instrumentation: {
        title: 'Instrumentation',
        description:
            'The tracking code you add or configure to record activity in your application, such as sending an event when a visitor selects a filter.',
        slug: '/docs/product-analytics/capture-events',
    },
    scout: {
        title: 'Scout',
        description:
            'A scout is a scheduled agent that explores your PostHog data and raises a hand when it finds something worth knowing.',
        slug: '/docs/self-driving/scouts',
    },
    signal: {
        title: 'Signal',
        description:
            'A signal is a structured finding: something worth knowing, with the evidence behind it and a suggested action.',
        slug: '/docs/self-driving/signals',
    },
    report: {
        title: 'Report',
        description:
            'A report groups related signals into one item of work. Instead of triaging a noisy stream of findings, you get a single, framed problem with the evidence behind it.',
        slug: '/docs/self-driving/reports',
    },
    inbox: {
        title: 'Inbox',
        description:
            'The inbox is where self-driving hands work back to you. Reports and the pull requests the loop opens both land here, ranked by priority, so the most important work rises to the top.',
        slug: '/docs/self-driving/inbox',
    },
    'signal source': {
        title: 'Signal source',
        description:
            'Signal sources are built-in pipelines that watch one stream continuously: error tracking, session replay, and health checks inside PostHog, plus external tools like Zendesk, GitHub Issues, and Linear.',
        slug: '/docs/self-driving/inbox/sources',
    },
    generation: {
        title: 'Generation',
        description:
            'Generations are events that capture LLM calls and their responses. They represent interactions and conversations with an AI model, tracked as `$ai_generation` events.',
        slug: '/docs/ai-observability/generations',
    },
    'ai session': {
        title: 'AI session',
        description:
            'Sessions group related traces together through the `$ai_session_id` property, so a multi-turn conversation reads as one thread. This is separate from the PostHog session behind a session replay, and you set it yourself when you capture.',
        slug: '/docs/ai-observability/sessions',
    },
    trace: {
        title: 'Trace',
        description:
            'Traces are a collection of generations and spans that capture a full interaction between a user and an LLM, along with the properties PostHog autocaptures: the person, total cost, total latency, and more.',
        slug: '/docs/ai-observability/traces',
    },
    span: {
        title: 'Span',
        description:
            'Spans are units of work within an LLM trace: individual operations like function calls, vector searches, or data retrieval steps.',
        slug: '/docs/ai-observability/spans',
    },
    evaluation: {
        title: 'Evaluation',
        description:
            'Evaluations automatically assess the quality of your LLM generations. PostHog runs them as LLM-as-a-judge, deterministic code, or sentiment analysis.',
        slug: '/docs/ai-evals',
    },
    'LLM-as-a-judge': {
        title: 'LLM-as-a-judge',
        description:
            'Uses an LLM to score each generation against a prompt you define, returning a pass/fail result with reasoning. Great for nuanced, subjective checks like tone, helpfulness, or hallucination detection.',
        slug: '/docs/ai-evals',
    },
    'code-based evaluation': {
        title: 'Code-based evaluation',
        description:
            'Runs deterministic code you write against each generation, returning a pass/fail result. Great for rule-based checks like format validation, keyword detection, or length limits. Free to run with no LLM cost.',
        slug: '/docs/ai-evals',
    },
    hog: {
        title: 'Hog',
        description:
            "PostHog's own programming language, the one that also powers realtime destinations. It reads like JavaScript with := for assignment and runs inside PostHog, so there's no service of your own to keep alive. Not to be confused with HogQL, the SQL-like language for querying your data.",
        slug: '/docs/hog',
    },
    'custom property': {
        title: 'Custom property',
        description:
            'Metadata you attach to your AI generations – a feature name, a tenant, a prompt version – making it easier to filter, analyze, and understand your LLM usage patterns.',
        slug: '/docs/ai-observability/custom-properties',
    },
    'session replay': {
        title: 'Session Replay',
        description:
            'Records what real users do in your product and plays it back like a DVR, with console logs, network requests, and errors at the exact moment they happened.',
        slug: '/docs/session-replay',
    },
    'feature flag': {
        title: 'Feature flag',
        description:
            'Feature flags let you ship code without shipping the feature. Wrap a change in a flag, roll it out to 1% of users, watch what happens, and turn it off the moment something looks wrong.',
        slug: '/docs/feature-flags',
    },
    'distinct id': {
        title: 'Distinct ID',
        description: 'Every event in PostHog has a distinct ID – a unique identifier that groups events together.',
        slug: '/docs/data/persons',
    },
    'transactional email': {
        title: 'Transactional email',
        description:
            "An email that someone needs because of something they did or something that happened to their account, like a receipt or a security alert. A marketing opt-out doesn't stop it.",
        slug: '/docs/workflows/concepts/marketing-vs-transactional',
    },
    'idempotency key': {
        title: 'Idempotency key',
        description:
            "A name you give to one email. If you send the same request again with the same key within 7 days, PostHog returns the first result and doesn't send the email twice.",
        slug: '/docs/workflows/transactional/retries-and-errors',
    },
    bounce: {
        title: 'Bounce',
        description:
            "An email that the recipient's mail server refused. A hard bounce is for good, so PostHog stops sending to that address. A soft bounce is for a short time, so the address may work again later.",
        slug: '/docs/workflows/concepts/bounces-and-suppressions',
    },
    automation: {
        title: 'Automation',
        description:
            'Steps that start when someone does something, then wait, branch, and send email or push notifications.',
        slug: '/docs/workflows/automations',
    },
    'marketing email': {
        title: 'Marketing email',
        description:
            'An email that promotes your product or keeps people engaged with it, like a newsletter or a reminder. People must be able to opt out of it.',
        slug: '/docs/workflows/concepts/marketing-vs-transactional',
    },
    broadcast: {
        title: 'Broadcast',
        description: 'One email or push notification that goes to a group of people, once or on a schedule.',
        slug: '/docs/workflows/broadcasts',
    },
    'release condition': {
        title: 'Release conditions',
        description:
            'This specifies the conditions a user must meet to access the feature flag and receive a value. Release conditions do not apply to remote config flags.',
        slug: '/docs/feature-flags/creating-feature-flags#release-conditions',
    },
    'local evaluation': {
        title: 'Local evaluation',
        description:
            'Instead of making a request for each flag, PostHog will periodically request and store feature flag definitions locally, enabling you to evaluate flags without making additional requests.',
        slug: '/docs/feature-flags/local-evaluation',
    },
    bootstrapping: {
        title: 'Bootstrapping',
        description:
            'Bootstrapping Feature Flags makes precomputed flag values available as soon as a client-side PostHog SDK initializes. This prevents flicker and enables startup logic, such as redirects, to use flags before the SDK finishes its first /flags request.',
        slug: '/docs/feature-flags/bootstrapping',
    },
    payload: {
        title: 'Payload',
        description:
            'A payload is an additional piece of information sent to your app when a flag is matched for a user. The returned value can be any valid JSON type (object, array, number, string, boolean, or null).',
        slug: '/docs/feature-flags/creating-feature-flags#payloads',
    },
    exception: {
        title: 'Exception',
        description:
            'Error tracking captures exceptions from across your stack and turns them into issues you can prioritize, assign, and resolve – each one carrying the affected person, their session replay, and the events around it.',
        slug: '/docs/error-tracking',
    },
    'cost calculation': {
        title: 'Cost calculation',
        description:
            "PostHog computes each call's cost from input and output tokens, cached token reads and writes, and any per-request or web-search charges, using the provider and model on the event.",
        slug: '/docs/ai-observability/calculating-costs',
    },
    'AI Observability dashboard': {
        title: 'AI Observability dashboard',
        description:
            'An overview of your LLM usage and performance, with insights on users, generations, cost, latency, and errors available out of the box.',
        slug: '/docs/ai-observability/dashboard',
    },
    'errors tab': {
        title: 'Errors tab',
        description:
            'Groups and aggregates error messages from your LLM application, normalizing away ids and timestamps so the same underlying failure lands as one issue you can prioritize.',
        slug: '/docs/ai-observability/errors',
    },
    'user feedback': {
        title: 'User feedback',
        description:
            'A native Surveys integration that collects thumbs up/down responses and written feedback attached directly to a given trace, so a rating sits next to the generation it was about.',
        slug: '/docs/ai-observability/collect-user-feedback',
    },
    'prompt management': {
        title: 'Prompt management',
        description:
            'Create and update LLM prompts directly in PostHog. Prompts are fetched at runtime through the SDK, every change creates an immutable version, and a version links to the generations it produced.',
        slug: '/docs/prompt-management',
    },
    'sentiment analysis': {
        title: 'Sentiment analysis',
        description:
            'Classifies the sentiment of user messages as positive, neutral, or negative using a local ML model. Free to run with no LLM cost.',
        slug: '/docs/ai-observability/sentiment',
    },
    person: {
        title: 'Person',
        description:
            'People in PostHog represent the users behind your events. People have person profiles with properties, which you can filter on, build cohorts from, and use to target feature flags.',
        slug: '/docs/data/persons',
    },
    'person property': {
        title: 'Person property',
        description:
            'Person properties enable you to capture, manage, and analyze specific data about a user. You can use them to create filters or cohorts, which can then be used in insights, feature flags, surveys, and more.',
        slug: '/docs/product-analytics/person-properties',
    },
    event: {
        title: 'Event',
        description:
            'An event is the core unit of data in PostHog. It represents an interaction a user has with your app or website: button clicks, pageviews, query completions, signups.',
        slug: '/docs/data/events',
    },
    session: {
        title: 'Session',
        description:
            'A session is a set of events that capture a single use of your product or visit to your website. A new session starts after 30 minutes of inactivity, and a new session triggers a new session replay.',
        slug: '/docs/data/sessions',
    },
    experiment: {
        title: 'Experiments',
        description:
            'Experiments let you test a change against a control and find out whether it actually worked. You define variants and metrics; PostHog randomizes your users and runs the statistics.',
        slug: '/docs/experiments',
    },
    funnel: {
        title: 'Funnels',
        description:
            'Funnels enable you to visualize your flows and understand where the friction points are so that you can improve them.',
        slug: '/docs/product-analytics/funnels',
    },
    autocapture: {
        title: 'Autocapture',
        description:
            'PostHog can automatically capture a variety of events in your app – clicks, form submissions, pageviews – without specific tracking code.',
        slug: '/docs/product-analytics/autocapture',
    },
    scanner: {
        title: 'Scanner',
        description:
            'A scanner is a Replay Vision probe you configure once: a prompt describing what to look for, a type deciding the shape of the answer, and filters choosing which recordings it runs against.',
        slug: '/docs/replay-vision/scanner-types',
    },
    observation: {
        title: 'Observation',
        description:
            "One scanner applied to one recording. Each observation is saved as a `$recording_observed` event, so a scanner's output behaves like any other event in PostHog.",
        slug: '/docs/replay-vision/observations',
    },
    masking: {
        title: 'Masking',
        description:
            'Masking replaces content with asterisks or a blank box before it leaves the device, so what you mask never reaches PostHog. It applies at capture time – a replay recorded unmasked stays that way.',
        slug: '/docs/session-replay/privacy',
    },
    'trigger group': {
        title: 'Trigger group',
        description:
            'A set of conditions that decide whether a session is recorded, with its own sample rate and minimum duration. Groups are ORed, so a session records if it matches any of them.',
        slug: '/docs/session-replay/how-to-control-which-sessions-you-record',
    },
    'rage click': {
        title: 'Rage click',
        description:
            'Several clicks in quick succession on the same element – PostHog captures it as a `$rageclick` event, and it usually means something looked clickable and did nothing.',
        slug: '/docs/session-replay/how-to-watch-recordings',
    },
    'replay vision': {
        title: 'Replay Vision',
        description:
            'Replay Vision uses AI to automatically watch your session recordings and turn what it sees into structured, queryable data. You configure scanners – named AI probes that describe what to look for – and PostHog applies them to your recordings.',
        slug: '/docs/replay-vision',
    },
    cohort: {
        title: 'Cohort',
        description:
            'A group of people with something in common. In a retention insight, PostHog automatically groups people by when they did the start event. Saved cohorts are separate lists you create and can use to filter insights.',
        slug: '/docs/data/cohorts',
    },
    'static cohort': {
        title: 'Static cohort',
        description:
            'A saved list of people that changes only when someone updates it. You can add people manually, upload a CSV, or take a one-time snapshot of people matching criteria.',
        slug: '/docs/data/cohorts#static-and-dynamic-cohorts',
    },
    'self-driving': {
        title: 'Self-driving',
        description:
            'PostHog makes your product self-driving: it pairs the full context of your product with agents that find problems and opportunities and ship the fix – reactively when prompted, or proactively via the inbox.',
        slug: '/docs/self-driving',
    },
    'reverse proxy': {
        title: 'Reverse proxy',
        description:
            'A reverse proxy routes requests to PostHog through your own domain. Ad blockers keep lists of known analytics domains, so traffic sent to a domain they have catalogued is dropped before it reaches PostHog.',
        slug: '/docs/advanced/proxy',
    },
    'managed proxy': {
        title: 'Managed proxy',
        description:
            'PostHog runs the reverse proxy for you on a subdomain you own, handling the SSL certificate, the routing, and the maintenance. Free on PostHog Cloud, and all you need is access to your DNS.',
        slug: '/docs/advanced/proxy/managed-reverse-proxy',
    },
    'content security policy': {
        title: 'Content Security Policy',
        description:
            'A browser policy naming which origins a page may load code and send data to. A policy that does not name PostHog stops the recorder script from being served, so no session is captured.',
        slug: '/docs/advanced/content-security-policy',
    },
    'saved filter': {
        title: 'Saved filter',
        description:
            'A set of recording filters you name and keep. It stays live, so opening it again returns the sessions matching those conditions now, not the ones that matched when you saved it.',
        slug: '/docs/session-replay/how-to-watch-recordings',
    },
    collection: {
        title: 'Collection',
        description:
            'A set of specific recordings you add by hand. Unlike a saved filter it does not change on its own, which makes it the place to keep sessions you want to revisit or share.',
        slug: '/docs/session-replay/how-to-watch-recordings',
    },
    'console log': {
        title: 'Console log',
        description:
            'The browser console output captured alongside a recording – logs, warnings, and errors – placed on the player timeline at the moment each one fired.',
        slug: '/docs/session-replay/console-log-recording',
    },
    'network request': {
        title: 'Network request',
        description:
            'The requests a page made during a recording, with their timing and status. Payloads and headers are captured only if you turn that on, and are subject to your masking rules.',
        slug: '/docs/session-replay/network-recording',
    },
    comment: {
        title: 'Comment',
        description:
            'A note left on a recording at a given timestamp, so a teammate opening the session lands on the moment you meant rather than the start of it.',
        slug: '/docs/session-replay/how-to-watch-recordings',
    },
    subprocessor: {
        title: 'Subprocessor',
        description:
            'A third party PostHog uses to process your data on your behalf. Every one is listed publicly, so you can see who touches the data before you agree to it.',
        slug: '/subprocessors',
    },
    DPA: {
        title: 'DPA',
        description:
            "PostHog's Data Processing Agreement: the contract covering how we process personal data on your behalf, which subprocessors are involved, and where the data is held.",
        slug: '/dpa',
    },
    HIPAA: {
        title: 'HIPAA',
        description:
            'The US health privacy law. Handling protected health information in PostHog means using a HIPAA-eligible configuration and signing a BAA – not every PostHog feature is covered by one.',
        slug: '/docs/privacy/hipaa-compliance',
    },
    BAA: {
        title: 'BAA',
        description:
            'A Business Associate Agreement: the contract HIPAA requires before a vendor may handle protected health information. It covers only the services it names.',
        slug: '/docs/privacy/hipaa-compliance',
    },
    PHI: {
        title: 'PHI',
        description:
            'Protected Health Information: health data tied to an identifiable person. HIPAA governs how it is stored, transmitted, and who may process it.',
        slug: '/docs/privacy/hipaa-compliance',
    },
    issue: {
        title: 'Issue',
        description:
            'A group of exceptions PostHog considers the same problem. Assigning, resolving, and alerting all happen on the issue, not on the individual throws inside it.',
        slug: '/docs/error-tracking/issues-and-exceptions',
    },
    fingerprint: {
        title: 'Fingerprint',
        description:
            'The value that decides which issue an exception joins. PostHog builds one from the exception type, message, and stack frames, and you can override it when the default groups too coarsely or too finely.',
        slug: '/docs/error-tracking/fingerprints',
    },
    'grouping rule': {
        title: 'Grouping rule',
        description:
            'A set of filters on exception properties, saved in PostHog. Every exception that matches the filters joins the same issue. PostHog checks rules at ingestion, so changing one needs no deploy.',
        slug: '/docs/error-tracking/grouping-issues#option-1-custom-grouping-rule',
    },
    'stack trace': {
        title: 'Stack trace',
        description:
            'The chain of calls that led to the throw, innermost frame first. It is only readable if the code it points at was not minified, or if you uploaded something that maps it back.',
        slug: '/docs/error-tracking/stack-traces',
    },
    'source map': {
        title: 'Source map',
        description:
            'A file mapping minified code back to the source you wrote. Without one, a stack trace names a column in a bundle rather than a line in your repository.',
        slug: '/docs/error-tracking/upload-source-maps',
    },
} satisfies Record<string, TermDefinition>

export type TermName = keyof typeof TERMS

interface TermProps {
    /** A key of `TERMS`, matched case-insensitively – authors capitalize a term that opens a
     * sentence. Typed as `string` because MDX authors aren't type-checked, and an unknown name
     * fails soft below rather than failing the build. */
    name?: string
    /** Override the rendered text, e.g. to pluralize: <Term name="scout">scouts</Term>. */
    children?: React.ReactNode
    className?: string
}

/** Keys are lowercase; a term opening a sentence is written capitalized and still has to match. */
function lookUp(name?: string): TermDefinition | undefined {
    if (!name) {
        return undefined
    }
    const terms: Record<string, TermDefinition> = TERMS
    return terms[name] ?? terms[name.toLowerCase()]
}

/** First mention only – repeated, the dotted underlines stop reading as helpful. */
export default function Term({ name, children, className = '' }: TermProps): JSX.Element {
    const definition = lookUp(name)
    const posthog = usePostHog()

    // Fail soft on unknown names – an author typo prints plain text instead of crashing the page.
    if (!definition) {
        return <>{children ?? name}</>
    }

    return (
        // A small tooltip, not the site's glossary preview card: the whole word is the link, so
        // the card carries no button of its own – the arrow under the word says where it belongs.
        <Tooltip
            delay={0}
            side="bottom"
            trigger={
                <Link
                    to={definition.slug}
                    state={{ newWindow: true }}
                    onMouseEnter={() =>
                        posthog?.capture('pocket_guide_interaction', { kind: 'term_hover', term: name })
                    }
                    // Dotted underlines distinguish definitions from ordinary navigation links.
                    className={`font-semibold text-primary underline decoration-current decoration-dotted decoration-2 underline-offset-4 hover:decoration-solid focus-visible:decoration-solid ${className}`}
                >
                    {children ?? name}
                </Link>
            }
            contentClassName="max-w-72 select-text px-3 py-2 text-left leading-normal"
        >
            <p className="m-0 text-[0.8125rem] font-bold text-primary">{definition.title}</p>
            <ReactMarkdown
                className="m-0 mt-0.5 text-[0.8125rem] leading-snug text-secondary [&_p]:m-0"
                components={{ code: ({ children }) => <InlineCode>{children}</InlineCode> }}
            >
                {definition.description}
            </ReactMarkdown>
        </Tooltip>
    )
}
