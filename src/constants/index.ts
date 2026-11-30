// Paths that have raw markdown available for copying/downloading. `/learn` is here so a
// scout's SKILL.md is fetchable as agent context – see components/SelfDrivingInbox/README.md.
// `/pricing` covers `/pricing/agent-estimates`; `/pricing.md` itself is built from billing data
// by `generatePricingMd`, not scraped, because no MDX node has the slug `/pricing`.
export const MARKDOWN_CONTENT_PATHS = [
    '/docs',
    '/handbook',
    '/blog',
    '/newsletter',
    '/changelog',
    '/learn',
    '/pricing',
    '/compare',
    '/faq',
] as const

// Section index pages have no scraped `.md`. generateRawMarkdownPages only sees nodes
// matching `/^/(docs|handbook|...)/` (onPostBuild.ts) — note the trailing slash, which
// requires a segment after the section name — so `/docs` and friends are never processed.
// `/changelog` and `/pricing` are the exceptions: generateChangelogMd and generatePricingMd
// write those two by hand.
//
// Some entries are a single page, not a section. onPostBuild adds these to the scrape, so they
// get a `.md` the same way pages inside a section do.
export const MARKDOWN_SINGLE_PAGES: readonly string[] = ['/faq']
const SECTION_ROOTS_WITH_MARKDOWN: readonly string[] = ['/changelog', '/pricing', ...MARKDOWN_SINGLE_PAGES]

export const isMarkdownContentPath = (path: string): boolean => {
    const normalized = path.replace(/\/$/, '')
    return MARKDOWN_CONTENT_PATHS.some((p) =>
        normalized === p ? SECTION_ROOTS_WITH_MARKDOWN.includes(p) : normalized.startsWith(`${p}/`)
    )
}

// Hosted PostHog MCP server (streamable HTTP). Shared by the install UI and the WebMCP tools.
// middleware.ts keeps its own copy, and its test checks that the two match.
export const MCP_SERVER_URL = 'https://mcp.posthog.com/mcp'

// Twig is PostHog's interactive learning environment. Keep every website touchpoint on this
// shared URL so a future destination change cannot leave one entry point behind.
export const TWIG_URL = 'https://twig.com'
export const TWIG_VISIT_RECORDING_URL =
    'https://res.cloudinary.com/dmukukwp6/video/upload/twig_current_visit_v1_fe96396a8b.mp4'

// Default avatar fallback (DrakeHog, flipped horizontally)
export const AVATAR_FALLBACK_URL =
    'https://res.cloudinary.com/dmukukwp6/image/upload/a_hflip,f_png/drake_yah_a4a2087404.svg'

export const PRODUCT_COUNT = 10
export const APP_COUNT = 34 // total of /products - ai agents.md and cdp readme.md
export const CUSTOMER_COUNT = 500000

// screensaver
export const INACTIVITY_TIMEOUTS = {
    FOCUSED: 240000, // 240 seconds (4 minutes)
    UNFOCUSED: 120000, // 120 seconds (2 minutes)
} as const

export const explorerGridColumns =
    'grid-cols-2 @xs:grid-cols-3 @md:grid-cols-3 @lg:grid-cols-4 @xl:grid-cols-5 @2xl:grid-cols-6 @3xl:grid-cols-7 @4xl:grid-cols-8 @5xl:grid-cols-9 @6xl:grid-cols-10 @7xl:grid-cols-11'

export const TABLE_CLASSES = 'min-w-full overflow-x-auto -mx-5 px-5 lg:-mx-6 lg:px-6 xl:-mx-12 xl:px-12'

export const getVideoClasses = (fullWidthContent: boolean) =>
    `aspect-video rounded-sm mx-auto transition-all ${fullWidthContent ? 'w-full' : 'max-w-4xl'}`

// Base prose classes without size modifiers
export const PROSE_CORE = `prose dark:prose-invert
    prose-a:underline 
    prose-a:font-semibold
    
    prose-p:leading-normal 

    prose-li:leading-normal

    prose-h1:tracking-tight
    prose-h1:text-3xl
    prose-h1:mt-0
    prose-h1:mb-2
    
    prose-h2:tracking-tight

    prose-h3:tracking-tight

    prose-img:m-0

    `

export const PROSE = `${PROSE_CORE} `

// Function to generate prose classes with size variations
export const getProseClasses = (size?: 'sm' | 'base' | 'lg') => {
    switch (size) {
        case 'base':
            return PROSE_CORE
        case 'lg':
            return `${PROSE_CORE} prose-lg`
        case 'sm':
        default:
            return `${PROSE_CORE} prose-sm prose-h1:text-2xl`
    }
}
