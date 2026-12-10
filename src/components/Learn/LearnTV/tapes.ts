import { LEARN_VIDEOS, type LearnVideo } from './videos'

/**
 * The VHS tapes on `/learn/videos`: one tape for each video in `LEARN_VIDEOS`, in groups. Add a video's tape here
 * with `videoTape()` when the video is in `LEARN_VIDEOS`.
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

/** A tape for a real Learn TV video. The title and description come from `LEARN_VIDEOS`. */
const videoTape = (videoSlug: string, product: string, duration: string): VhsTape => {
    const video = LEARN_VIDEOS.find((v) => v.slug === videoSlug)
    if (!video) throw new Error(`No Learn TV video with the slug "${videoSlug}"`)
    return { slug: video.slug, title: video.title, product, description: video.description, duration, video }
}

export const TAPE_GROUPS: TapeGroup[] = [
    {
        title: 'Build with AI',
        color: 'purple',
        tapes: [videoTape('aio-traces', 'AI OBSERVABILITY', '4:24')],
    },
]
