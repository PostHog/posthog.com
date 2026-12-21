import { LEARN_VIDEOS, type LearnVideo } from './videos'

/**
 * The VHS tapes on `/learn/videos`: one shelf for each series. A tape without a video is "coming soon": it sits on the
 * shelf so the series reads as one set. Add one with `{ slug, title, product, description, duration: '' }`.
 */

/** The label colours, from the Hoglitos VHS tape. */
export const TAPE_COLORS = {
    cobalt: '#0457FF',
    yellow: '#FFA81C',
    cornBlue: '#2BB3DF',
    tangerine: '#FF5C1C',
    lime: '#A0CA21',
    purple: '#A737D2',
} as const

export type TapeColor = keyof typeof TAPE_COLORS

export interface VhsTape {
    /** The key. */
    slug: string
    title: string
    /** The product, in capitals, e.g. "AI OBSERVABILITY". The product filter uses it. */
    product: string
    description: string
    /** "m:ss". Empty for a tape that is coming soon. */
    duration: string
    /** The Learn TV video. Without it, the tape is coming soon. */
    video?: LearnVideo
}

export interface TapeSeries {
    title: string
    color: TapeColor
    tapes: VhsTape[]
}

/** A tape for a real Learn TV video. The title and description come from `LEARN_VIDEOS`. */
const videoTape = (videoSlug: string, product: string, duration: string): VhsTape => {
    const video = LEARN_VIDEOS.find((v) => v.slug === videoSlug)
    if (!video) throw new Error(`No Learn TV video with the slug "${videoSlug}"`)
    return { slug: video.slug, title: video.title, product, description: video.description, duration, video }
}

export const TAPE_SERIES: TapeSeries[] = [
    {
        title: 'Build with AI',
        color: 'purple',
        tapes: [
            videoTape('aio-traces', 'AI OBSERVABILITY', '4:24'),
            videoTape('aio-evals', 'AI OBSERVABILITY', '4:58'),
            videoTape('aio-patterns', 'AI OBSERVABILITY', '4:41'),
        ],
    },
]
