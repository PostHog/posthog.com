/** The volumes on the shelf. Data only, so `gatsby/` can import it in Node at build time. */

/**
 * Spine colors. Each volume's `token` must equal its product's color in `PRODUCT_COLORS`
 * (src/constants/productColors.ts), the color of the product's icon in the Products menu, so a book
 * matches its product. It is a copy because this file has no imports (`node --test` and `gatsby/` load
 * it directly); pocketGuides.test.ts fails if they differ. Limited to safelisted tokens, since the spine
 * is built as `bg-<token>`.
 */
export type PocketGuideToken = 'blue' | 'purple' | 'yellow' | 'seagreen' | 'orange' | 'red' | 'teal'

/** Optional pages under a Learn hub, at /learn/<product>/<page>. */
export type LearnHubPage = 'videos' | 'agent-prompts-and-mcp' | 'live-playground'

/** A page nested under a hub page, at /learn/<product>/<page>/<slug>. Its src/pages file must exist. The hub page link opens the first one. */
export interface LearnHubSubpage {
    slug: string
    name: string
}

export interface PocketGuideVolume {
    /** Topic directory: contents/learn/<id>/pocket-guide/. Independent of the public route. */
    id: string
    title: string
    /** One line on the shelf. What the volume gets you, not what's in it. */
    description: string
    /** Project color token, bare – callers build text-/border-/bg- from it. */
    token: PocketGuideToken
    /** Printed on the docs library spines, which sort by it. The shelf follows array order. */
    volume: number
    /** Docs slug of the product this volume teaches. Omit when it teaches no single product. */
    docsProduct?: string
    /** Product handle for the tabbed Learn reader. Omit to use the regular docs sidebar. */
    productHandle?: string
    /** Route where Pocket Guide touchpoints should open this volume. */
    learnPath?: string
    /** Show an Overview page at /learn/<product> and list the extra hub pages that exist. Omit for a flat chapter list. */
    learnHub?: {
        pages?: LearnHubPage[]
        subpages?: Partial<Record<LearnHubPage, LearnHubSubpage[]>>
        /** Chapters with this `section:` frontmatter sit in a collapsible Self-driving group, not under Pocket guide. */
        selfDrivingSection?: string
    }
    /** Count the front matter and primer while this volume consists of those two learning pages. */
    countOrientationPages?: boolean
    /** A hand-written src/pages file owns this route, so don't generate one. */
    hasStaticPage?: boolean
    /** Announced but unwritten – renders as a cover with a sash and no link. */
    comingSoon?: boolean
}

/**
 * Every volume opens the same way: front matter at `pocketGuideOrder: 0`, a 101 at 1. Guides are what
 * follows. Authors assigning `pocketGuideOrder` in a volume's MDX frontmatter count from here.
 */
export const FIRST_GUIDE_BOOK_ORDER = 2

export const POCKET_GUIDE_VOLUMES: PocketGuideVolume[] = [
    {
        id: 'product-analytics',
        title: 'Product Analytics',
        description: 'Record what people do in Twig, connect their activity, and build reports you can explain.',
        token: 'blue',
        volume: 5,
        docsProduct: 'product-analytics',
        productHandle: 'product_analytics',
        learnPath: '/learn/product-analytics/pocket-guide',
        learnHub: { pages: ['agent-prompts-and-mcp', 'live-playground'] },
        countOrientationPages: true,
    },
    {
        id: 'ai-observability',
        title: 'AI Observability',
        description: 'Tracing every LLM call, scoring what comes back, and seeing what users do with it.',
        token: 'purple',
        volume: 2,
        docsProduct: 'ai-observability',
        productHandle: 'ai_observability',
        learnPath: '/learn/ai-observability/pocket-guide',
        learnHub: {
            pages: ['videos', 'agent-prompts-and-mcp', 'live-playground'],
            subpages: {
                'live-playground': [
                    { slug: 'twig', name: 'Twig.com' },
                    { slug: 'online-and-offline-evals', name: 'Online and offline evals' },
                ],
            },
        },
    },
    {
        id: 'data-stack',
        title: 'Data Stack',
        description:
            'Model revenue, conversion, activation, and usage once, so every dashboard and downstream model reuses the same definition.',
        token: 'purple',
        volume: 3,
        docsProduct: 'data-warehouse',
        productHandle: 'data_warehouse',
        learnPath: '/learn/warehouse/pocket-guide',
    },
    {
        id: 'session-replay',
        title: 'Session Replay',
        description: 'Watch how people actually use your product – or let Replay Vision watch it for you.',
        token: 'yellow',
        volume: 4,
        docsProduct: 'session-replay',
        productHandle: 'session_replay',
        learnPath: '/learn/session-replay/pocket-guide',
        learnHub: { pages: ['agent-prompts-and-mcp', 'live-playground'] },
    },
    {
        id: 'feature-flags',
        title: 'Feature Flags',
        description: 'Ship code turned off, then decide from PostHog who gets it – and turn it back off in seconds.',
        token: 'seagreen',
        volume: 6,
        docsProduct: 'feature-flags',
        productHandle: 'feature_flags',
        learnPath: '/learn/feature-flags/pocket-guide',
        learnHub: { pages: ['agent-prompts-and-mcp'] },
    },
    {
        id: 'self-driving',
        title: 'Self-driving',
        description: 'Scouts that watch your product and open a pull request when something breaks.',
        token: 'red',
        volume: 1,
        docsProduct: 'self-driving',
        learnPath: '/docs/self-driving/pocket-guide',
    },
    {
        id: 'error-tracking',
        title: 'Error Tracking',
        description: 'Catch what breaks, measure who it hurts, and hand the fix to an agent.',
        token: 'orange',
        volume: 7,
        docsProduct: 'error-tracking',
        productHandle: 'error_tracking',
        learnPath: '/learn/error-tracking/pocket-guide',
        learnHub: { pages: ['agent-prompts-and-mcp'], selfDrivingSection: 'Self-drive' },
    },
    {
        id: 'data-pipelines',
        title: 'Data Pipelines',
        description: 'Move data from sources through transformations to destinations.',
        token: 'blue',
        volume: 8,
        docsProduct: 'data-pipelines',
        productHandle: 'data_pipelines',
        learnPath: '/learn/data-pipelines/pocket-guide',
        learnHub: { pages: ['agent-prompts-and-mcp'] },
        comingSoon: true,
    },
    {
        id: 'workflows',
        title: 'Workflows',
        description:
            'Send email with PostHog: a booking confirmation from your own code, a reminder that stops when the guest books, and a broadcast to everyone at once.',
        token: 'teal',
        volume: 9,
        docsProduct: 'workflows',
        productHandle: 'workflows_emails',
        learnPath: '/learn/workflows/pocket-guide',
        learnHub: {
            pages: ['agent-prompts-and-mcp', 'live-playground'],
            subpages: {
                'live-playground': [
                    { slug: 'twig', name: 'Twig.com' },
                    { slug: 'follow-an-email', name: 'Follow an email' },
                ],
            },
        },
    },
]

export const PUBLISHED_POCKET_GUIDE_VOLUMES = POCKET_GUIDE_VOLUMES.filter((volume) => !volume.comingSoon)

/** The Learn fields a product's data can set. */
export interface LearnProduct {
    slug?: string
    /** Volume id; the volume's `learnHub` decides the hub pages. */
    pocketGuideVolume?: string
}

/** The hub a product's Learn tab shows, including hubs for coming-soon guides. */
export function learnHubFor(product?: LearnProduct | null): PocketGuideVolume['learnHub'] | undefined {
    return product?.pocketGuideVolume ? volumeById(product.pocketGuideVolume)?.learnHub : undefined
}

/** True when a product has a Learn tab for a published or coming-soon guide. */
export function hasLearnTab(product?: LearnProduct | null): boolean {
    return Boolean(product?.pocketGuideVolume)
}

/** The `volume` property on Learn events uses the registered ID, including for coming-soon guides. */
export function learnTrackingVolume(product?: LearnProduct | null): string | undefined {
    return product?.pocketGuideVolume ?? product?.slug
}

/** The volume that teaches a product, if one does. Drives `GuidesForProduct` on tool docs pages. */
export function volumeForProduct(docsProduct: string): PocketGuideVolume | undefined {
    return PUBLISHED_POCKET_GUIDE_VOLUMES.find((v) => v.docsProduct === docsProduct)
}

export function volumeById(id: string): PocketGuideVolume | undefined {
    return POCKET_GUIDE_VOLUMES.find((v) => v.id === id)
}

/** A page in the volume's Self-driving section (`learnHub.selfDrivingSection`), which sits after the story. */
export function isSelfDrivingPage(volumeId: string, page: { section?: string | null }): boolean {
    const section = volumeById(volumeId)?.learnHub?.selfDrivingSection
    return Boolean(section) && page.section === section
}

/** SEO title for a chapter. The intro chapter shares the volume's title, so it reads "A pocket guide to <volume>". */
export function pocketGuidePageTitle(volume: PocketGuideVolume, chapterTitle?: string): string {
    if (!chapterTitle || chapterTitle === volume.title) return `A pocket guide to ${volume.title}`
    return `${chapterTitle} – ${volume.title} pocket guide`
}

/** Covers, cards, and Pocket Guide links open the volume's configured entry route. */
export function pocketGuideUrl(volume: PocketGuideVolume): string {
    return volume.learnPath ?? `/pocket-guides/${volume.id}`
}

/** Resolve a source MDX URL to its public reader, preserving chapter, query, and fragment. */
export function pocketGuideDestination(url: string): string {
    const match =
        url.match(/^\/pocket-guides\/([^/?#]+)(.*)$/) ?? url.match(/^\/learn\/([^/]+)\/pocket-guide(?=\/|[?#]|$)(.*)$/)
    const volume = match && volumeById(match[1])
    return volume ? `${pocketGuideUrl(volume)}${match[2]}` : url
}

/**
 * Authored guide sources live at `/learn/<id>/pocket-guide/...`. The leading slash is optional
 * because Gatsby's MDX `slug` field omits it. gatsby/algoliaConfig.js (plain JS) keeps a copy.
 */
export const POCKET_GUIDE_SOURCE = /^\/?learn\/([^/]+)\/pocket-guide(?:\/|$)/

/** Identify authored guide content; never infer the topic from a public docs slug. */
export function pocketGuideSourceVolume(sourceSlug: string): PocketGuideVolume | undefined {
    const match = sourceSlug.match(POCKET_GUIDE_SOURCE)
    return match ? volumeById(match[1]) : undefined
}

/** Shared by full and preview builds. Skills, starters, and unordered drafts aren't pages. */
export function pocketGuidePageContext(sourceSlug: string, order?: number | null) {
    const volume = pocketGuideSourceVolume(sourceSlug)
    if (
        !volume ||
        volume.comingSoon ||
        typeof order !== 'number' ||
        sourceSlug.endsWith('/SKILL') ||
        /\/_/.test(sourceSlug)
    )
        return undefined
    const publicPath = pocketGuideDestination(sourceSlug).replace(/\/$/, '')
    return {
        publicPath,
        volumeId: volume.id,
        chapter: order === 0 ? '' : publicPath.split('/').pop() || '',
    }
}
