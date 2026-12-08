import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

type Actor = 'agent' | 'you' | 'hog'
type StepState = 'todo' | 'run' | 'wait' | 'done'

// The steps of `hog setup`, in order. Keep them in sync with the setup table in hog/README.md (PostHog/posthog).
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
        actor: 'hog',
        description: 'Lists the other products that you can enable, and the skills that help.',
    },
    { name: 'mcp', actor: 'hog', description: 'Checks if your agent also has the PostHog MCP.' },
    { name: 'connected', actor: 'hog', description: 'Writes the commands for later work into the AGENTS.md note.' },
]

export const ACTOR_COLOR: Record<Actor, string> = {
    agent: 'text-blue',
    you: 'text-red dark:text-yellow',
    hog: 'text-green',
}
const GLYPH: Record<StepState, string> = { todo: '·', run: '●', wait: '◐', done: '✓' }
const STEP_MS = 550
const LOGIN_MS = 1800
const GAP_MS = 120

// Plays `hog setup` once when it scrolls into view. It waits on the login step, and `onLogin` fires
// when the person approves, so the page can stamp the hoggie in the margin.
export default function SetupLadder({ onLogin }: { onLogin?: (approved: boolean) => void }): JSX.Element {
    const reducedMotion = useReducedMotion()
    const listRef = useRef<HTMLOListElement>(null)
    const timers = useRef<ReturnType<typeof setTimeout>[]>([])
    const [states, setStates] = useState<StepState[]>(() => STEPS.map(() => 'todo'))
    const [connected, setConnected] = useState(false)

    const setStep = (index: number, state: StepState) =>
        setStates((current) => current.map((value, i) => (i === index ? state : value)))

    const play = useCallback(() => {
        timers.current.forEach(clearTimeout)
        timers.current = []
        setConnected(false)
        onLogin?.(false)
        if (reducedMotion) {
            setStates(STEPS.map(() => 'done'))
            setConnected(true)
            onLogin?.(true)
            return
        }
        setStates(STEPS.map(() => 'todo'))
        let at = 200
        STEPS.forEach(({ actor }, index) => {
            const isLogin = actor === 'you'
            timers.current.push(setTimeout(() => setStep(index, isLogin ? 'wait' : 'run'), at))
            at += isLogin ? LOGIN_MS : STEP_MS
            if (isLogin) timers.current.push(setTimeout(() => onLogin?.(true), at - 350))
            timers.current.push(setTimeout(() => setStep(index, 'done'), at))
            at += GAP_MS
        })
        timers.current.push(setTimeout(() => setConnected(true), at + 200))
    }, [reducedMotion, onLogin])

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

    return (
        <div className="mt-5 overflow-hidden rounded border border-primary bg-primary">
            <div className="flex items-center justify-between gap-3 border-b border-primary bg-accent px-3 py-2 font-code text-xs text-secondary">
                <span>
                    <span className="text-muted">$</span> hog setup --products product_analytics,session_replay
                </span>
                <button
                    type="button"
                    onClick={play}
                    className="shrink-0 rounded border border-primary bg-primary px-2 py-0.5 hover:text-primary"
                >
                    replay
                </button>
            </div>
            <ol ref={listRef} className="m-0 list-none p-0 font-code text-sm">
                {STEPS.map(({ name, actor, description }, index) => {
                    const state = states[index]
                    const todo = state === 'todo'
                    return (
                        <li
                            key={name}
                            className={`m-0 grid grid-cols-[1.5ch_minmax(0,1fr)] gap-x-3 border-b border-primary px-3 py-2 last:border-b-0 @2xl/reader-content:grid-cols-[1.5ch_10ch_6ch_minmax(0,1fr)] ${
                                todo ? 'text-muted' : ''
                            } ${state === 'wait' ? 'bg-yellow/10' : ''}`}
                        >
                            <span
                                className={`inline-block w-[1.5ch] text-center ${
                                    state === 'done'
                                        ? 'text-green'
                                        : state === 'wait'
                                        ? 'text-red dark:text-yellow'
                                        : ''
                                } ${state === 'run' ? 'animate-pulse' : ''}`}
                                aria-hidden="true"
                            >
                                {GLYPH[state]}
                            </span>
                            <span className="font-bold">
                                {name}{' '}
                                <span
                                    className={`font-normal ${ACTOR_COLOR[actor]} @2xl/reader-content:hidden ${
                                        todo ? 'opacity-60' : ''
                                    }`}
                                >
                                    ({actor})
                                </span>
                            </span>
                            <span
                                className={`hidden ${ACTOR_COLOR[actor]} @2xl/reader-content:inline ${
                                    todo ? 'opacity-60' : ''
                                }`}
                            >
                                {actor}
                            </span>
                            <span
                                className={`col-start-2 font-sans text-secondary @2xl/reader-content:col-start-auto ${
                                    todo ? 'opacity-60' : ''
                                }`}
                            >
                                {description}
                            </span>
                        </li>
                    )
                })}
            </ol>
            <p
                className={`m-0 border-t border-primary px-3 py-2 font-code text-sm text-green transition-opacity ${
                    connected ? 'opacity-100' : 'opacity-0'
                }`}
                aria-hidden={!connected}
            >
                ✓ 12 events arrived in the last 30 seconds. You&apos;re connected.
            </p>
        </div>
    )
}
