import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { Button } from 'components/UI/Button'
import '@fontsource/source-code-pro'
import './box-drawing.css'

type Actor = 'agent' | 'you' | 'hog'
type StepState = 'todo' | 'run' | 'wait' | 'done'

// The steps of `hog setup`, in order. Keep them in sync with the setup table in README.md of PostHog/hog.
const STEPS: { name: string; actor: Actor; description: string }[] = [
    {
        name: 'purpose',
        actor: 'agent',
        description: 'Finds what the project needs PostHog for, from the code and the chat. It asks you no questions.',
    },
    {
        name: 'login',
        actor: 'you',
        description: 'Opens the login page in your browser. A new user can sign up on the same page.',
    },
    {
        name: 'project',
        actor: 'hog',
        description: 'Names the project in posthog.json and enables the products that you selected.',
    },
    {
        name: 'agents-md',
        actor: 'hog',
        description: 'Writes a note in AGENTS.md, so the next session continues from this step.',
    },
    {
        name: 'install',
        actor: 'agent',
        description: 'Gets the token and the install skill. Then the agent writes the code.',
    },
    { name: 'review', actor: 'agent', description: 'Checks its changes against the rules.' },
    { name: 'verify', actor: 'hog', description: 'Waits up to 30 seconds for your first events.' },
    {
        name: 'sources',
        actor: 'hog',
        description:
            'Finds Stripe, Supabase, and other data sources in your manifests. It reads key names only, never values.',
    },
    {
        name: 'products',
        actor: 'agent',
        description: 'Offers the other PostHog products, and the skills that help with them.',
    },
    { name: 'mcp', actor: 'hog', description: 'Checks if your agent also has the PostHog MCP.' },
    { name: 'connected', actor: 'you', description: 'You get a summary, with a link to connect each data source.' },
]

export const ACTOR_COLOR: Record<Actor, string> = {
    agent: 'text-blue',
    you: 'text-red dark:text-yellow',
    hog: 'text-green',
}
type Text = { text: string; className?: string }
type Cell = { width: number; lines: Text[] }

const GLYPH: Record<StepState, Text> = {
    todo: { text: '·', className: 'text-muted' },
    run: { text: '>', className: 'text-primary animate-pulse' },
    wait: { text: '?', className: 'text-red dark:text-yellow' },
    done: { text: '✓', className: 'text-green' },
}
const STEP_MS = 550
const LOGIN_MS = 1800
const GAP_MS = 120

const MAX_TABLE_COLUMNS = 104
const NARROW_TABLE_COLUMNS = 72
const RULER_CHARACTERS = 100
const STEP_WIDTH = Math.max(...STEPS.map(({ name }) => name.length), 'Step'.length)
const WHO_WIDTH = Math.max(...STEPS.map(({ actor }) => actor.length), 'Who'.length)
const CONNECTED_MESSAGE = "12 events arrived in the last 30 seconds. You're connected."

function wrapWords(text: string, width: number): string[] {
    const lines: string[] = []
    let line = ''
    for (const word of text.split(' ')) {
        if (line && line.length + 1 + word.length > width) {
            lines.push(line)
            line = word
        } else {
            line = line ? `${line} ${word}` : word
        }
    }
    return [...lines, line]
}

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)

function useTableColumns(rulerRef: React.RefObject<HTMLElement>, containerRef: React.RefObject<HTMLElement>) {
    const [columns, setColumns] = useState(NARROW_TABLE_COLUMNS)
    useEffect(() => {
        const ruler = rulerRef.current
        const container = containerRef.current
        if (!ruler || !container) return
        const measure = () => {
            const characterWidth = ruler.getBoundingClientRect().width / RULER_CHARACTERS
            if (!characterWidth) return
            setColumns(Math.min(MAX_TABLE_COLUMNS, Math.floor(container.clientWidth / characterWidth)))
        }
        const observer = new ResizeObserver(measure)
        observer.observe(container)
        measure()
        return () => observer.disconnect()
    }, [rulerRef, containerRef])
    return columns
}

function Border({ children }: { children: React.ReactNode }) {
    return <span className="font-normal text-muted">{children}</span>
}

function Rule({ widths, left, middle, right }: { widths: number[]; left: string; middle: string; right: string }) {
    return (
        <div>
            <Border>{left + widths.map((width) => '─'.repeat(width + 2)).join(middle) + right}</Border>
        </div>
    )
}

function Row({ cells, className = '' }: { cells: Cell[]; className?: string }) {
    const height = Math.max(...cells.map(({ lines }) => lines.length))
    return (
        <>
            {Array.from({ length: height }, (_, lineIndex) => (
                <div key={lineIndex} className={className}>
                    <Border>│</Border>
                    {cells.map(({ width, lines }, cellIndex) => {
                        const { text = '', className: textClassName } = lines[lineIndex] ?? {}
                        return (
                            <React.Fragment key={cellIndex}>
                                {' '}
                                <span className={textClassName}>{text.padEnd(width)}</span> <Border>│</Border>
                            </React.Fragment>
                        )
                    })}
                </div>
            ))}
        </>
    )
}

// Plays `hog setup` once when it scrolls into view. It waits on the login step.
export default function SetupLadder(): JSX.Element {
    const reducedMotion = useReducedMotion()
    const listRef = useRef<HTMLPreElement>(null)
    const rulerRef = useRef<HTMLSpanElement>(null)
    const containerRef = useRef<HTMLDivElement>(null)
    const timers = useRef<ReturnType<typeof setTimeout>[]>([])
    const [states, setStates] = useState<StepState[]>(() => STEPS.map(() => 'todo'))
    const [connected, setConnected] = useState(false)

    const setStep = (index: number, state: StepState) =>
        setStates((current) => current.map((value, i) => (i === index ? state : value)))

    const play = useCallback(() => {
        timers.current.forEach(clearTimeout)
        timers.current = []
        setConnected(false)
        if (reducedMotion) {
            setStates(STEPS.map(() => 'done'))
            setConnected(true)
            return
        }
        setStates(STEPS.map(() => 'todo'))
        let at = 200
        STEPS.forEach(({ name }, index) => {
            const isLogin = name === 'login'
            timers.current.push(setTimeout(() => setStep(index, isLogin ? 'wait' : 'run'), at))
            at += isLogin ? LOGIN_MS : STEP_MS
            timers.current.push(setTimeout(() => setStep(index, 'done'), at))
            at += GAP_MS
        })
        timers.current.push(setTimeout(() => setConnected(true), at + 200))
    }, [reducedMotion])

    useEffect(() => {
        const list = listRef.current
        if (!list) return
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return
                observer.disconnect()
                play()
            },
            { threshold: 0.35 }
        )
        observer.observe(list)
        return () => {
            observer.disconnect()
            timers.current.forEach(clearTimeout)
        }
    }, [play])

    const columns = useTableColumns(rulerRef, containerRef)
    const narrow = columns < NARROW_TABLE_COLUMNS
    const fixedWidths = narrow ? [1, STEP_WIDTH] : [1, STEP_WIDTH, WHO_WIDTH]
    const separators = 3 * fixedWidths.length
    const descriptionWidth = Math.max(12, columns - 4 - separators - sum(fixedWidths))
    const widths = [...fixedWidths, descriptionWidth]
    const fullWidth = sum(widths) + separators

    const headerCells: Cell[] = [
        { width: 1, lines: [] },
        { width: STEP_WIDTH, lines: [{ text: 'Step' }] },
        ...(narrow ? [] : [{ width: WHO_WIDTH, lines: [{ text: 'Who' }] }]),
        { width: descriptionWidth, lines: [{ text: 'What it does' }] },
    ]

    return (
        <div className="mt-6">
            <div className="flex items-center justify-between gap-3">
                <span className="min-w-0 text-primary [overflow-wrap:anywhere]">
                    <span className="text-muted">$</span> hog setup product-analytics,session-replay
                </span>
                <Button appearance="flat" size="sm" onClick={play} className="shrink-0 font-code">
                    replay
                </Button>
            </div>
            <div ref={containerRef} className="relative mt-2 overflow-x-auto overflow-y-hidden">
                <span aria-hidden="true" className="invisible absolute w-0 overflow-hidden">
                    <span ref={rulerRef} className="whitespace-pre text-13">
                        {'x'.repeat(RULER_CHARACTERS)}
                    </span>
                </span>
                <ol className="sr-only">
                    {STEPS.map(({ name, actor, description }) => (
                        <li key={name}>
                            {name}, by {actor}: {description}
                        </li>
                    ))}
                </ol>
                <p role="status" className="sr-only">
                    {connected ? CONNECTED_MESSAGE : ''}
                </p>
                <pre
                    ref={listRef}
                    aria-hidden="true"
                    className="m-0 w-max bg-transparent p-0 font-['Source_Code_Pro','Source_Code_Pro_Box',Menlo,Consolas,monaco,monospace] text-13 leading-[1.2] text-secondary"
                >
                    <Rule widths={widths} left="┌" middle="┬" right="┐" />
                    <Row cells={headerCells} className="font-bold text-primary" />
                    <Rule widths={widths} left="├" middle="┼" right="┤" />
                    {STEPS.map(({ name, actor, description }, index) => {
                        const state = states[index]
                        const dim = state === 'todo' ? 'opacity-50' : ''
                        const nameLine = { text: name, className: `font-bold text-primary ${dim}` }
                        const actorLine = { text: actor, className: `${ACTOR_COLOR[actor]} ${dim}` }
                        const cells: Cell[] = [
                            { width: 1, lines: [GLYPH[state]] },
                            { width: STEP_WIDTH, lines: narrow ? [nameLine, actorLine] : [nameLine] },
                            ...(narrow ? [] : [{ width: WHO_WIDTH, lines: [actorLine] }]),
                            {
                                width: descriptionWidth,
                                lines: wrapWords(description, descriptionWidth).map((text) => ({
                                    text,
                                    className: dim,
                                })),
                            },
                        ]
                        return <Row key={name} cells={cells} className={state === 'wait' ? 'bg-yellow/15' : ''} />
                    })}
                    <Rule widths={widths} left="├" middle="┴" right="┤" />
                    <Row
                        cells={[
                            {
                                width: fullWidth,
                                lines: wrapWords(CONNECTED_MESSAGE, fullWidth - 2).map((line, lineIndex) => ({
                                    text: `${lineIndex === 0 ? '✓' : ' '} ${line}`,
                                    className: connected ? 'text-green' : 'opacity-0',
                                })),
                            },
                        ]}
                    />
                    <Rule widths={[fullWidth]} left="└" middle="" right="┘" />
                </pre>
            </div>
        </div>
    )
}
