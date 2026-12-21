/** What a Learn video page knows about one watch of its video. */
export interface VideoWatch {
    /** Seconds of the video played, not counting seeks */
    watched: number
    /** The last position reported */
    last: number
    /** The milestones already sent */
    sent: number[]
}

export const newVideoWatch = (): VideoWatch => ({ watched: 0, last: 0, sent: [] })

/**
 * Add one position report to a watch, and return the milestones it reaches for the first time. Only a small step
 * forward counts as playback, so a seek or a transcript jump adds no watched time. Milestone 0 is the first step of
 * playback, and it fires on autoplay too. 25, 50, and 75 are shares of the duration. 100 is 95% of the duration, so
 * the end credits do not hide a completed watch.
 */
export function addVideoPosition(watch: VideoWatch, seconds: number, duration: number): number[] {
    const step = seconds - watch.last
    watch.last = seconds
    if (step > 0 && step < 2) watch.watched += step
    const percent = duration > 0 ? (watch.watched / duration) * 100 : 0
    const reached = [0, 25, 50, 75, 100].filter(
        (milestone) =>
            !watch.sent.includes(milestone) &&
            (milestone === 0 ? watch.watched > 0 : percent >= (milestone === 100 ? 95 : milestone))
    )
    watch.sent.push(...reached)
    return reached
}
