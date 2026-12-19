import React, { CSSProperties, useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { Slack } from 'components/Icons'
import { AppTile, ClaudeAppIcon, PostHogAIIcon } from 'components/Home/DataStory/Query/appIcons'
import { Chip } from 'components/UI/Chip'
import { cn } from '../../../utils'
import WebDemo from './WebDemo'
import SlackDemo from './SlackDemo'
import CLIDemo from './CLIDemo'
import { DemoActive } from './active'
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

const ShowAllIcon = () => (
    <AppTile className="bg-gradient-to-b from-[#3A3A3C] to-[#1C1C1E]">
        <span className="grid w-[62%] grid-cols-2 gap-[3px]">
            {[0, 1, 2, 3].map((index) => (
                <span key={index} className="aspect-[5/4] rounded-[2px] bg-white/80" />
            ))}
        </span>
    </AppTile>
)

const StackIcon = () => (
    <AppTile className="bg-gradient-to-b from-[#3A3A3C] to-[#1C1C1E]">
        <span className="relative aspect-[5/4] w-[62%]">
            {['#6A6A6E', '#9A9A9E', '#D4D4D6'].map((color, index) => {
                const offset = `${(2 - index) * 12}%`
                return (
                    <span
                        key={color}
                        style={{ left: offset, top: offset, backgroundColor: color }}
                        className="absolute h-[76%] w-[76%] rounded-[2px] shadow-sm"
                    />
                )
            })}
        </span>
    </AppTile>
)

const DockButton = ({
    label,
    open,
    lift = true,
    onClick,
    children,
}: {
    label: string
    open?: boolean
    lift?: boolean
    onClick: () => void
    children: React.ReactNode
}): JSX.Element => (
    <button type="button" aria-label={label} onClick={onClick} className="group relative flex items-center">
        <span
            className={cn(
                'absolute -right-[7px] size-1 rounded-full bg-black/60 transition-opacity dark:bg-white/70',
                open ? 'opacity-100' : 'opacity-0'
            )}
        />
        <span
            className={cn(
                'block size-10 text-base transition-transform duration-200 ease-out group-active:brightness-75',
                lift &&
                    'group-hover:-translate-x-1.5 group-hover:scale-110 group-focus-visible:-translate-x-1.5 group-focus-visible:scale-110'
            )}
        >
            {children}
        </span>
        <span className="pointer-events-none absolute right-full z-10 mr-3 whitespace-nowrap rounded-md bg-primary px-2 py-0.5 text-sm font-semibold text-primary opacity-0 shadow-sm transition duration-200 ease-out group-hover:-translate-x-1.5 group-hover:opacity-100 group-focus-visible:-translate-x-1.5 group-focus-visible:opacity-100">
            {label}
        </span>
    </button>
)

const SURFACES: { name: string; Icon: () => JSX.Element; Demo: () => JSX.Element }[] = [
    { name: 'PostHog Web', Icon: PostHogAIIcon, Demo: WebDemo },
    { name: 'Slack', Icon: SlackAppIcon, Demo: SlackDemo },
    { name: 'Terminal', Icon: TerminalAppIcon, Demo: CLIDemo },
    { name: 'Claude', Icon: ClaudeAppIcon, Demo: MCPDemo },
]

// Every card is 8:5, like a demo, so a demo shows whole in the stack, the grid, and the carousel. A card sets only
// its top and sides, and its height follows its width. The stacked card is exactly two grid cards in size, so the
// grid gap (1.5rem) is three cascade steps (0.5rem).
// A card's corners scale with its width (cqw is a percent of the stack's width), like the demo inside it. A grid card
// is half as wide as a stacked one, so its radius is half too.
const STACKED_RADIUS = 'rounded-[clamp(6px,2.25cqw,20px)]'
const SPREAD_RADIUS = 'rounded-[clamp(4px,1.125cqw,10px)]'
const STACKED = ['top-0 left-0 right-6', 'top-2 left-2 right-4', 'top-4 left-4 right-2', 'top-6 left-6 right-0']

// The bottom row starts one grid card (8:5 of half the width, less half the 1.5rem gap) plus the gap down.
const SPREAD = [
    'top-0 left-0 right-[calc(50%+0.75rem)]',
    'top-0 right-0 left-[calc(50%+0.75rem)]',
    'top-[calc((50cqw_-_0.75rem)_*_5_/_8_+_1.5rem)] left-0 right-[calc(50%+0.75rem)]',
    'top-[calc((50cqw_-_0.75rem)_*_5_/_8_+_1.5rem)] right-0 left-[calc(50%+0.75rem)]',
]

const DEPTH = [
    '',
    'scale-[0.985] brightness-[0.97]',
    'scale-[0.97] brightness-[0.94]',
    'scale-[0.955] brightness-[0.91]',
]

type ViewTransitionDocument = Document & { startViewTransition?: (update: () => void) => unknown }

// Moves the windows into the carousel or back with a View Transition, where the browser supports it.
const transition = (update: () => void) => {
    const { startViewTransition } = document as ViewTransitionDocument
    if (!startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) update()
    else startViewTransition.call(document, () => flushSync(update))
}

export default function DemoStack(): JSX.Element {
    const [stacked, setStacked] = useState(true)
    const [order, setOrder] = useState(SURFACES.map((_, index) => index))
    const [open, setOpen] = useState<number | null>(null)
    const toFront = (index: number) => setOrder((current) => [index, ...current.filter((other) => other !== index)])

    // The stack follows the carousel, so each window lands in its place when the carousel closes.
    const showSlide = (index: number) => {
        toFront(index)
        setOpen(index)
    }

    const openCarousel = (index: number) => transition(() => showSlide(index))

    const bringToFront = (index: number) => {
        toFront(index)
        setStacked(true)
    }

    const closeCarousel = () => transition(() => setOpen(null))

    useEffect(() => {
        if (stacked || open !== null) return
        const close = (event: KeyboardEvent) => event.key === 'Escape' && setStacked(true)
        window.addEventListener('keydown', close)
        return () => window.removeEventListener('keydown', close)
    }, [stacked, open])

    return (
        <div className="@container/demos flex items-center gap-4">
            <div className="@container relative min-w-0 flex-1 pb-6">
                {/* The front card's size, plus the cascade below and to the right of it. */}
                <div className="mr-6 aspect-[8/5]" />
                {SURFACES.map(({ name, Demo }, index) => {
                    const rank = order.indexOf(index)
                    const active = !stacked || rank === 0
                    return (
                        <button
                            key={name}
                            type="button"
                            aria-label={`Open ${name} demo`}
                            onClick={() => openCarousel(index)}
                            // While the carousel is open, its slides have these names, so the windows give them up.
                            style={
                                {
                                    zIndex: SURFACES.length - rank,
                                    viewTransitionName: open === null ? popName(index) : undefined,
                                    viewTransitionClass: POP_TRANSITION,
                                } as CSSProperties
                            }
                            className={`absolute aspect-[8/5] origin-bottom-right overflow-hidden ${WINDOW_EDGE} bg-primary text-left shadow-md transition-[inset,transform,box-shadow,border-radius,filter] duration-300 ease-out ${
                                stacked
                                    ? `${STACKED_RADIUS} ${STACKED[rank]} ${DEPTH[rank]}`
                                    : `${SPREAD_RADIUS} ${SPREAD[index]}`
                            } ${
                                open !== null ? 'invisible' : ''
                            } hover:-translate-y-1 hover:shadow-lg focus-visible:-translate-y-1 focus-visible:shadow-lg active:scale-[0.98]`}
                        >
                            {open === null && (
                                <DemoActive.Provider value={active}>
                                    <Demo key={String(active)} />
                                </DemoActive.Provider>
                            )}
                        </button>
                    )
                })}
                {SURFACES.map(({ name }, index) => (
                    <span
                        key={name}
                        className={cn(
                            'pointer-events-none absolute z-10 flex aspect-[8/5] items-end justify-center transition-opacity duration-200',
                            SPREAD[index],
                            stacked || open !== null ? 'opacity-0' : 'opacity-100 delay-200'
                        )}
                    >
                        <Chip className="translate-y-1/2 shadow-sm">{name}</Chip>
                    </span>
                ))}
            </div>
            <div className="hidden shrink-0 flex-col items-center gap-2 rounded-2xl border border-primary bg-accent p-2.5 shadow-lg @2xl/demos:flex">
                {SURFACES.map(({ name, Icon }, index) => (
                    <DockButton
                        key={name}
                        label={name}
                        open={stacked && order[0] === index}
                        onClick={() => bringToFront(index)}
                    >
                        <Icon />
                    </DockButton>
                ))}
                <span className="w-full border-t border-primary" />
                <DockButton lift={false} label={stacked ? 'Show all' : 'Stack'} onClick={() => setStacked(!stacked)}>
                    {stacked ? <ShowAllIcon /> : <StackIcon />}
                </DockButton>
            </div>
            {open !== null && (
                <DemoCarousel
                    slides={SURFACES}
                    order={order}
                    index={open}
                    onSelect={showSlide}
                    onClose={closeCarousel}
                />
            )}
        </div>
    )
}
