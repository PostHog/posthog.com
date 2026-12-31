import React, { useEffect, useRef, useState } from 'react'
import SpeechBubble from 'components/SpeechBubble'
import { focusRing } from 'components/UI/styles'
import { MAX_LINE_LENGTH, STANDARD_LINES } from './lines'

const BUBBLE_MS = 1800

export interface PokeableHoggieProps {
    hoggie: React.ComponentType<{ title?: string; className?: string }>
    hoggieTitle: string
    hoggieLines?: string[]
    hoggieLinesOnly?: boolean
}

export default function PokeableHoggie({
    hoggie: Hoggie,
    hoggieTitle,
    hoggieLines = [],
    hoggieLinesOnly = false,
}: PokeableHoggieProps): JSX.Element {
    const [nudging, setNudging] = useState(false)
    const [pokes, setPokes] = useState(0)
    const [bouncing, setBouncing] = useState(false)
    const [saying, setSaying] = useState('')
    const lastLine = useRef('')
    const bubbleTimer = useRef<ReturnType<typeof setTimeout>>()

    const linesKey = hoggieLines.join('\n')
    useEffect(() => {
        if (process.env.NODE_ENV !== 'production') {
            hoggieLines
                .filter((line) => line.length > MAX_LINE_LENGTH)
                .forEach((line) =>
                    console.warn(
                        `HoggieCallout: "${line}" is longer than ${MAX_LINE_LENGTH} characters. It may not fit the speech bubble.`
                    )
                )
        }
    }, [linesKey])

    useEffect(
        () => () => {
            clearTimeout(bubbleTimer.current)
        },
        []
    )

    const nudge = () => {
        if (!bouncing) setNudging(true)
    }

    const poke = () => {
        const lines = hoggieLinesOnly && hoggieLines.length > 0 ? hoggieLines : [...STANDARD_LINES, ...hoggieLines]
        const fresh = lines.filter((line) => line !== lastLine.current)
        const line = fresh[Math.floor(Math.random() * fresh.length)] ?? lines[0]
        lastLine.current = line
        setSaying(line)
        setNudging(false)
        setPokes((count) => count + 1)
        setBouncing(true)
        clearTimeout(bubbleTimer.current)
        bubbleTimer.current = setTimeout(() => setSaying(''), BUBBLE_MS)
    }

    return (
        <>
            <div
                role="status"
                className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-3 w-max max-w-[11rem] -translate-x-1/2"
            >
                {saying && (
                    <SpeechBubble
                        key={saying}
                        className="px-3 py-2 text-center text-sm font-medium motion-safe:animate-hog-bubble"
                    >
                        {saying}
                    </SpeechBubble>
                )}
            </div>
            <button
                type="button"
                aria-label="Poke the hog"
                onClick={poke}
                onPointerEnter={nudge}
                className={`h-full cursor-pointer rounded-sm ${focusRing}`}
            >
                <span
                    onAnimationEnd={(event) => event.target === event.currentTarget && setNudging(false)}
                    className={`block h-full origin-[50%_92%] ${nudging ? 'motion-safe:animate-hog-nudge' : ''}`}
                >
                    <span
                        key={pokes}
                        onAnimationEnd={() => setBouncing(false)}
                        className={`block h-full origin-[50%_92%] ${bouncing ? 'motion-safe:animate-hog-poke' : ''}`}
                    >
                        <Hoggie title={hoggieTitle} className="block h-full w-auto max-w-none" />
                    </span>
                </span>
            </button>
        </>
    )
}
