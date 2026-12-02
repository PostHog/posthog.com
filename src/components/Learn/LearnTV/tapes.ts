import { LEARN_VIDEOS, type LearnVideo } from './videos'

/**
 * The VHS tapes on `/learn/videos`.
 *
 * PLACEHOLDER CONTENT. Only "Traces and generations" is a real video. Every other tape is a placeholder from the
 * "P2 · Videos" Figma frame: it has a mock thumbnail, and its player shows no video. Replace a placeholder with
 * `videoTape()` when its video is in `LEARN_VIDEOS`.
 */

/** The label accent of a tape. Each value is a `brand` color token. */
export type TapeColor = 'yellow' | 'cobalt' | 'tangerine' | 'corn-blue' | 'purple' | 'lime'

export interface VhsTape {
    /** The anchor on `/learn/videos`, and the key. */
    slug: string
    title: string
    /** The label text on the tape, e.g. "SESSION REPLAY". The product filter uses it too. */
    product: string
    description: string
    /** "m:ss" */
    duration: string
    /** The Learn TV video. Without it, the tape is a placeholder. */
    video?: LearnVideo
}

export interface TapeGroup {
    title: string
    color: TapeColor
    tapes: VhsTape[]
}

const slugify = (title: string): string =>
    title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')

const placeholder = (title: string, product: string, description: string, duration: string): VhsTape => ({
    slug: slugify(title),
    title,
    product,
    description,
    duration,
})

/** A tape for a real Learn TV video. The title and description come from `LEARN_VIDEOS`. */
const videoTape = (videoSlug: string, product: string, duration: string): VhsTape => {
    const video = LEARN_VIDEOS.find((v) => v.slug === videoSlug)
    if (!video) throw new Error(`No Learn TV video with the slug "${videoSlug}"`)
    return { slug: video.slug, title: video.title, product, description: video.description, duration, video }
}

export const TAPE_GROUPS: TapeGroup[] = [
    {
        title: 'Start here',
        color: 'yellow',
        tapes: [
            placeholder(
                'Install PostHog in 5 minutes',
                'GETTING STARTED',
                'Add the snippet, send your first event, and see it land in PostHog.',
                '5:02'
            ),
            placeholder(
                'Send your first event',
                'GETTING STARTED',
                'Capture a custom event from your code and check its properties.',
                '3:48'
            ),
            placeholder(
                'Identify your users',
                'GETTING STARTED',
                'Connect anonymous visits to a signed-in person with identify.',
                '4:20'
            ),
        ],
    },
    {
        title: 'Understand your users',
        color: 'cobalt',
        tapes: [
            placeholder(
                'Your first funnel',
                'PRODUCT ANALYTICS',
                'Build a funnel from two events, then find the step where people leave.',
                '4:12'
            ),
            placeholder(
                'Retention, explained',
                'PRODUCT ANALYTICS',
                'Read a retention table and spot the cohort that sticks around.',
                '5:40'
            ),
            placeholder(
                'Web Analytics in 3 minutes',
                'WEB ANALYTICS',
                'Visitors, sources, and top pages, all in one dashboard you get for free.',
                '3:05'
            ),
            placeholder(
                'Watch a session replay',
                'SESSION REPLAY',
                'Open a recording and follow what one person actually did.',
                '3:36'
            ),
            placeholder(
                'Find rage clicks',
                'SESSION REPLAY',
                'Filter replays to the sessions where people clicked in frustration.',
                '2:58'
            ),
            placeholder(
                'Heatmaps 101',
                'HEATMAPS',
                'See where people click and scroll on a page, at a glance.',
                '3:14'
            ),
            placeholder(
                'Launch a survey',
                'SURVEYS',
                'Ask a one-question survey in your product and read the answers.',
                '4:05'
            ),
        ],
    },
    {
        title: 'Ship safely',
        color: 'tangerine',
        tapes: [
            placeholder(
                'Your first feature flag',
                'FEATURE FLAGS',
                'Ship code turned off, then turn it on for your team first.',
                '4:48'
            ),
            placeholder(
                'Roll out to 10%',
                'FEATURE FLAGS',
                'Release to a slice of users and watch what happens before going wider.',
                '3:30'
            ),
            placeholder(
                'Run an A/B test',
                'EXPERIMENTS',
                'Set up variants, pick a primary metric, and know when to call it.',
                '6:20'
            ),
            placeholder(
                'Read your results',
                'EXPERIMENTS',
                'Understand significance, exposure, and what the numbers do and do not say.',
                '5:12'
            ),
            placeholder(
                'Kill switch drills',
                'FEATURE FLAGS',
                'Turn a feature off in seconds, without a deploy or a rollback.',
                '2:44'
            ),
        ],
    },
    {
        title: 'Fix what breaks',
        color: 'corn-blue',
        tapes: [
            placeholder(
                'Triage an exception',
                'ERROR TRACKING',
                'Go from a new error to the person, session, and line of code behind it.',
                '4:30'
            ),
            placeholder(
                'Who did this bug hurt?',
                'ERROR TRACKING',
                'Measure which people and accounts an issue actually affected.',
                '3:52'
            ),
            placeholder(
                'Search your logs',
                'LOGS',
                'Find the log lines around an error without leaving PostHog.',
                '3:10'
            ),
            placeholder(
                'Trace a slow request',
                'TRACING',
                'Follow one request across services to find where the time went.',
                '4:40'
            ),
        ],
    },
    {
        title: 'Build with AI',
        color: 'purple',
        tapes: [
            // The one real video. It takes the place of the "Traces" tape in the design.
            videoTape('aio-traces', 'AI OBSERVABILITY', '4:24'),
            placeholder(
                'Evals',
                'AI OBSERVABILITY',
                'Score answers automatically so you know when quality slips.',
                '5:25'
            ),
            placeholder(
                'Cost tracking',
                'AI OBSERVABILITY',
                'Break down your AI spend by model, feature, and customer.',
                '3:58'
            ),
            placeholder(
                'Sessions',
                'AI OBSERVABILITY',
                'Group LLM traces into conversations to see the whole exchange.',
                '3:20'
            ),
            placeholder(
                'Ask PostHog AI',
                'POSTHOG AI',
                'Ask a question about your data in plain words and get the chart back.',
                '2:50'
            ),
            placeholder(
                'Set up the MCP',
                'MCP',
                'Connect your coding agent to PostHog so it can read your data.',
                '3:45'
            ),
        ],
    },
    {
        title: 'Model your business',
        color: 'lime',
        tapes: [
            placeholder(
                'Connect Stripe',
                'DATA STACK',
                'Sync Stripe into the data warehouse and query it next to your events.',
                '4:10'
            ),
            placeholder(
                'Model MRR with SQL',
                'DATA STACK',
                'Write one MRR definition that every dashboard can reuse.',
                '6:05'
            ),
            placeholder(
                'Revenue Analytics tour',
                'REVENUE ANALYTICS',
                'Revenue, churn, and expansion, tied back to what people do.',
                '4:35'
            ),
            placeholder(
                'Marketing attribution',
                'MARKETING ANALYTICS',
                'See which channels bring people who stick, not just people who visit.',
                '5:00'
            ),
            placeholder(
                'Your first workflow',
                'WORKFLOWS',
                'Send a message automatically when someone does something in your product.',
                '4:25'
            ),
        ],
    },
]

/** Tailwind classes per color. Literal strings, so Tailwind keeps them. */
export const TAPE_COLOR_CLASSES: Record<TapeColor, string> = {
    yellow: 'bg-brand-yellow',
    cobalt: 'bg-brand-cobalt',
    tangerine: 'bg-brand-tangerine',
    'corn-blue': 'bg-brand-corn-blue',
    purple: 'bg-brand-purple',
    lime: 'bg-brand-lime',
}

/** "4:24" → 264 */
export const durationSeconds = (duration: string): number => {
    const [minutes, seconds] = duration.split(':').map(Number)
    return minutes * 60 + seconds
}
