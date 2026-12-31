/** A Learn video. The video and its English captions are hosted on Wistia. */
export interface LearnVideo {
    slug: string
    title: string
    /** `handle` from `src/hooks/productData/*`. Groups videos by product, with the product's icon. */
    productHandle: string
    /** The series label on the card and the player, e.g. "AI Observability". */
    series: string
    description: string
    /** The Wistia media ID. `MediaPlayer` plays it, and the transcript reads its English captions. */
    wistiaId: string
    /** The card image, 16:9. */
    poster: string
    /** The next video in the series. Without `url`, it shows as coming soon. */
    next?: { title: string; url?: string }
}

export const LEARN_VIDEOS: LearnVideo[] = [
    {
        slug: 'aio-traces',
        title: 'Traces and generations',
        productHandle: 'ai_observability',
        series: 'AI Observability',
        description:
            'Use a trace to see inside one AI request, work back from a bad answer to the bug, then check that the fix works.',
        wistiaId: 'p092lqjim8',
        poster: 'https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/aio_traces_thumbnail_ab60d544d2.png',
        next: { title: 'Evals', url: '/learn/videos/aio-evals' },
    },
    {
        slug: 'aio-evals',
        title: 'Evals',
        productHandle: 'ai_observability',
        series: 'AI Observability',
        description:
            'Grade live traces with ready-made or custom judges, read the pass rates in eval reports, and run evals in CI before you ship.',
        wistiaId: '2rggxg6tsc',
        poster: 'https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/AIO_EVALS_thumbnail_e8747c4461.png',
        next: { title: 'Patterns', url: '/learn/videos/aio-patterns' },
    },
    {
        slug: 'aio-patterns',
        title: 'Patterns',
        productHandle: 'ai_observability',
        series: 'AI Observability',
        description:
            'Group similar traces to see what users ask and where your AI struggles, including problems no eval checks for.',
        wistiaId: '9nb2mfk4ul',
        poster: 'https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/AIO_PATTERNS_thumbnail_746a3ec1c2.png',
    },
]

export const learnVideoUrl = (video: LearnVideo): string => `/learn/videos/${video.slug}`

export const learnVideoBySlug = (slug: string): LearnVideo | undefined =>
    LEARN_VIDEOS.find((video) => video.slug === slug)
