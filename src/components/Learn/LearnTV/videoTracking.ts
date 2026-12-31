/** What a Learn video page knows about one watch of its video. */
export interface VideoWatch {
    /** The seconds of the video that played, each counted once, so a replay adds nothing */
    watched: Set<number>
    /** The last position reported */
    last: number
    /** The milestones already sent */
    sent: number[]
}

export const newVideoWatch = (): VideoWatch => ({ watched: new Set(), last: 0, sent: [] })

/**
 * Add one position report to a watch, and return the milestones it reaches for the first time. A report counts only
 * while the video plays (`playing`), as a small step forward, so a seek, a transcript jump, or a seek while paused adds
 * nothing. Each second of the video counts once, so replaying a part adds nothing. Milestone 0 is the first second
 * that plays, and it fires on autoplay too. 25, 50, and 75 are shares of the duration. 100 is 95% of the duration, so
 * the end credits do not hide a completed watch.
 */
export function addVideoPosition(watch: VideoWatch, seconds: number, duration: number, playing: boolean): number[] {
    const step = seconds - watch.last
    watch.last = seconds
    if (playing && step > 0 && step < 2) watch.watched.add(Math.floor(seconds))
    const percent = duration > 0 ? (watch.watched.size / Math.ceil(duration)) * 100 : 0
    const reached = [0, 25, 50, 75, 100].filter(
        (milestone) =>
            !watch.sent.includes(milestone) &&
            (milestone === 0 ? watch.watched.size > 0 : percent >= (milestone === 100 ? 95 : milestone))
    )
    watch.sent.push(...reached)
    return reached
}
