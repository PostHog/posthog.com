import React, { useState } from 'react'
import { flushSync } from 'react-dom'
import { MotionStyle, Transition, motion, useReducedMotion } from 'framer-motion'
import { Slack } from 'components/Icons'
import { AppTile, ClaudeAppIcon, PostHogAIIcon } from 'components/Home/DataStory/Query/appIcons'
import { cn } from '../../../utils'
import WebDemo from './WebDemo'
import SlackDemo from './SlackDemo'
import CLIDemo from './CLIDemo'
import { DemoActive, DemoResting } from './active'
import DemoCarousel, { POP_TRANSITION, WINDOW_EDGE, popName } from './DemoCarousel'
import MCPDemo from './MCPDemo'

const SlackAppIcon = () => (
    <AppTile className="bg-white">
        <Slack className="h-auto w-[62%]" />
    </AppTile>
)

const TerminalAppIcon = () => (
    <AppTile className="items-start justify-start bg-gradient-to-b from-[#3A3A3C] to-[#1C1C1E] p-[16%]">
        <span className="font-code text-[0.5em] font-bold leading-none text-[#30D158]">&gt;_</span>
    </AppTile>
)

const SURFACES: { name: string; Icon: () => JSX.Element; Demo: () => JSX.Element }[] = [
    { name: 'PostHog Web', Icon: PostHogAIIcon, Demo: WebDemo },
    { name: 'Slack', Icon: SlackAppIcon, Demo: SlackDemo },
    { name: 'Terminal', Icon: TerminalAppIcon, Demo: CLIDemo },
    { name: 'Claude', Icon: ClaudeAppIcon, Demo: MCPDemo },
]

// Every window is 8:5, like a demo, so its height follows its width. Narrow: the main window is full width, with the
// other three in a row below it. Wide: the main window spans three equal rows, and the other three sit in a column
// beside it, at the top, middle, and bottom of their rows, so the column lines up with the main window's edges.
const GRID =
    'grid grid-cols-3 gap-[3cqw] @2xl/demos:grid-cols-[4fr_1fr] @2xl/demos:grid-rows-3 @2xl/demos:gap-x-6 @2xl/demos:gap-y-0'
const SIDE = ['@2xl/demos:self-start', '@2xl/demos:self-center', '@2xl/demos:self-end']

const EASE = 'duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none'

type ViewTransitionDocument = Document & { startViewTransition?: (update: () => void) => unknown }

// Moves the windows into the carousel or back with a View Transition, where the browser supports it.
const transition = (update: () => void) => {
    const { startViewTransition } = document as ViewTransitionDocument
    if (!startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) update()
    else startViewTransition.call(document, () => flushSync(update))
}

export default function DemoStack(): JSX.Element {
    // The surface in each place: the main window first, then the three beside it.
    const [places, setPlaces] = useState(SURFACES.map((_, index) => index))
    const [open, setOpen] = useState<number | null>(null)
    const reduceMotion = useReducedMotion()
    const layout: Transition = { duration: reduceMotion ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }

    // The surface swaps places with the main window, so the other two stay where they are.
    const toMain = (index: number) =>
        setPlaces((current) => {
            const place = current.indexOf(index)
            if (place <= 0) return current
            const next = [...current]
            next[place] = current[0]
            next[0] = index
            return next
        })

    // The main window follows the carousel, so each window lands in its place when the carousel closes.
    const showSlide = (index: number) => {
        toMain(index)
        setOpen(index)
    }

    const openCarousel = (index: number) => transition(() => showSlide(index))

    const closeCarousel = () => transition(() => setOpen(null))

    return (
        <div className="@container/demos">
            <div className={GRID}>
                {SURFACES.map(({ name, Icon, Demo }, index) => {
                    const place = places.indexOf(index)
                    const main = place === 0
                    return (
                        <div
                            key={name}
                            style={{ order: place }}
                            className={
                                main ? 'col-span-3 @2xl/demos:col-span-1 @2xl/demos:row-span-3' : SIDE[place - 1]
                            }
                        >
                            <motion.button
                                layout={open === null}
                                transition={layout}
                                type="button"
                                aria-label={main ? `Open ${name} demo` : `Show ${name} demo`}
                                onClick={() => (main ? openCarousel(index) : toMain(index))}
                                style={
                                    {
                                        borderRadius: main ? 12 : 6,
                                        viewTransitionName: open === null ? popName(index) : undefined,
                                        viewTransitionClass: POP_TRANSITION,
                                    } as MotionStyle
                                }
                                className={cn(
                                    `relative block aspect-[8/5] w-full overflow-hidden ${WINDOW_EDGE} bg-primary text-left transition-[translate,scale,box-shadow,filter] ${EASE} hover:[translate:0_-4px] active:[scale:0.98]`,
                                    main
                                        ? 'shadow-lg hover:shadow-xl'
                                        : 'shadow-md hover:shadow-lg brightness-[0.9] hover:brightness-[0.95] @2xl/demos:hover:[translate:-6px_0]',
                                    open !== null && 'invisible'
                                )}
                            >
                                {open === null && (
                                    <DemoActive.Provider value={main}>
                                        <DemoResting.Provider value={!main}>
                                            <Demo key={String(main)} />
                                        </DemoResting.Provider>
                                    </DemoActive.Provider>
                                )}
                            </motion.button>
                            {!main && (
                                <motion.span
                                    layout
                                    transition={layout}
                                    aria-hidden
                                    className="pointer-events-none mt-2 flex h-5 items-center justify-center gap-1.5 text-sm text-secondary font-semibold"
                                >
                                    <span className="size-4 shrink-0">
                                        <Icon />
                                    </span>
                                    <span className="truncate">{name}</span>
                                </motion.span>
                            )}
                        </div>
                    )
                })}
            </div>
            {open !== null && (
                <DemoCarousel
                    slides={SURFACES}
                    order={places}
                    index={open}
                    onSelect={showSlide}
                    onClose={closeCarousel}
                />
            )}
        </div>
    )
}
