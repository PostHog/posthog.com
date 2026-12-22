import { useEffect, useState } from 'react'
import { EMPTY_WORLD, lastOf, send } from './simulation'
import type { Frame, Road, SendRequest, StopId, World } from './simulation'

const FIRST_STEP_MS = 600
const STEP_MS = 1500
const READING_MS_PER_CHARACTER = 45

export interface Journey {
    frames: Frame[]
    index: number
    frame?: Frame
    world: World
    isPlaying: boolean
    isDone: boolean
    run: (request: SendRequest, road: Road, options?: { until?: StopId; before?: World }) => void
    goTo: (index: number) => void
    show: (frames: Frame[]) => void
}

export function useJourney(source: string): Journey {
    const [frames, setFrames] = useState<Frame[]>([])
    const [index, setIndex] = useState(0)
    const [isPlaying, setIsPlaying] = useState(false)
    const lastIndex = frames.length - 1

    useEffect(() => {
        if (!isPlaying) return
        if (index >= lastIndex) {
            setIsPlaying(false)
            return
        }
        const readingTime = Math.max(STEP_MS, frames[index].text.length * READING_MS_PER_CHARACTER)
        const timer = window.setTimeout(() => setIndex(index + 1), index === 0 ? FIRST_STEP_MS : readingTime)
        return () => window.clearTimeout(timer)
    }, [isPlaying, index, lastIndex])

    const update = (nextFrames: Frame[], nextIndex: number, play: boolean): void => {
        setFrames(nextFrames)
        setIndex(nextIndex)
        setIsPlaying(play)
    }

    return {
        frames,
        index,
        frame: frames[index],
        world: frames[index]?.world ?? EMPTY_WORLD,
        isPlaying,
        isDone: frames.length > 0 && index === lastIndex,
        run: (request, road, { until, before = lastOf(frames)?.world ?? EMPTY_WORLD } = {}) => {
            const all = send(before, request, road)
            const end = all.findIndex(({ at }) => at === until)
            const visible = end < 0 ? all : all.slice(0, end + 1)
            const last = lastOf(visible)
            update(visible, 0, true)
            window.posthog?.capture('learn_playground_interaction', {
                action: 'email_run',
                source,
                outcome: last?.answer?.code ?? last?.label,
            })
        },
        goTo: (nextIndex) => update(frames, nextIndex, false),
        show: (nextFrames) => update(nextFrames, Math.max(0, nextFrames.length - 1), false),
    }
}
