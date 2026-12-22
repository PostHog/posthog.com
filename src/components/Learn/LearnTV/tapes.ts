import { LEARN_VIDEOS, type LearnVideo } from './videos'

/**
 * The videos on `/learn/videos`, in series. A tape without a video has no card. Add a video's tape with `videoTape()`
 * when the video is in `LEARN_VIDEOS`.
 */

export interface VhsTape {
    /** The key. */
    slug: string
    title: string
    /** The product, in capitals, e.g. "AI OBSERVABILITY". The product filter uses it. */
    product: string
    description: string
    /** "m:ss" */
    duration: string
    /** The Learn TV video. Without it, the tape has no card. */
    video?: LearnVideo
}

export interface TapeSeries {
    title: string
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
        tapes: [
            videoTape('aio-traces', 'AI OBSERVABILITY', '4:24'),
            videoTape('aio-evals', 'AI OBSERVABILITY', '4:58'),
            videoTape('aio-patterns', 'AI OBSERVABILITY', '4:42'),
        ],
    },
]
