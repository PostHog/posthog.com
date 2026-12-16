import React, { useState } from 'react'
import { IconSlack } from 'components/OSIcons'
import { AppTile, ClaudeAppIcon, PostHogAIIcon } from 'components/Home/DataStory/Query/appIcons'
import { Chip } from 'components/UI/Chip'
import { cn } from '../../../utils'
import WebDemo from './WebDemo'
import SlackDemo from './SlackDemo'
import CLIDemo from './CLIDemo'
import { DemoActive } from './active'
import MCPDemo from './MCPDemo'

const SlackAppIcon = () => (
    <AppTile className="bg-white">
        <IconSlack className="w-[62%] text-[#4A154B]" />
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

// The stacked card must be exactly two grid cards in size, so a demo has the same shape (and crop) in
// both. So the grid gap (1.5rem) is three cascade steps (0.5rem).
const STACKED = [
    'top-0 left-0 right-6 bottom-6',
    'top-2 left-2 right-4 bottom-4',
    'top-4 left-4 right-2 bottom-2',
    'top-6 left-6 right-0 bottom-0',
]

const SPREAD = [
    'top-0 left-0 right-[calc(50%+0.75rem)] bottom-[calc(50%+0.75rem)]',
    'top-0 right-0 left-[calc(50%+0.75rem)] bottom-[calc(50%+0.75rem)]',
    'bottom-0 left-0 top-[calc(50%+0.75rem)] right-[calc(50%+0.75rem)]',
    'bottom-0 right-0 top-[calc(50%+0.75rem)] left-[calc(50%+0.75rem)]',
]

export default function DemoStack(): JSX.Element {
    const [stacked, setStacked] = useState(true)
    const [order, setOrder] = useState(SURFACES.map((_, index) => index))
    const bringToFront = (index: number) => {
        setOrder([index, ...order.filter((other) => other !== index)])
        setStacked(true)
    }

    const select = (index: number) => {
        if (stacked && order[0] === index) return setStacked(false)
        bringToFront(index)
    }

    return (
        <div className="flex items-center gap-4">
            <div className="relative aspect-[8/5] min-w-0 flex-1">
                {SURFACES.map(({ name, Demo }, index) => {
                    const rank = order.indexOf(index)
                    const active = !stacked || rank === 0
                    return (
                        <button
                            key={name}
                            type="button"
                            aria-label={`${name} demo`}
                            aria-pressed={stacked && rank === 0}
                            onClick={() => select(index)}
                            style={{ zIndex: SURFACES.length - rank }}
                            className={`absolute overflow-hidden border border-primary bg-primary text-left shadow-md transition-[inset,transform,box-shadow,border-radius] duration-300 ease-out hover:-translate-y-1 hover:shadow-lg focus-visible:-translate-y-1 focus-visible:shadow-lg ${
                                stacked ? `rounded-lg ${STACKED[rank]}` : `rounded-md ${SPREAD[index]}`
                            }`}
                        >
                            <DemoActive.Provider value={active}>
                                <Demo key={String(active)} />
                            </DemoActive.Provider>
                        </button>
                    )
                })}
                {SURFACES.map(({ name }, index) => (
                    <span
                        key={name}
                        className={cn(
                            'pointer-events-none absolute z-10 flex items-end justify-center transition-opacity duration-200',
                            SPREAD[index],
                            stacked ? 'opacity-0' : 'opacity-100 delay-200'
                        )}
                    >
                        <Chip className="translate-y-1/2 shadow-sm">{name}</Chip>
                    </span>
                ))}
            </div>
            <div className="flex shrink-0 flex-col items-center gap-2 rounded-2xl border border-primary bg-accent p-2.5 shadow-lg">
                {SURFACES.map(({ name, Icon }, index) => (
                    <button
                        key={name}
                        type="button"
                        aria-label={`Show ${name} demo`}
                        onClick={() => bringToFront(index)}
                        className="group relative flex items-center"
                    >
                        <span
                            className={cn(
                                'absolute -right-[7px] size-1 rounded-full bg-black/60 transition-opacity dark:bg-white/70',
                                stacked && order[0] === index ? 'opacity-100' : 'opacity-0'
                            )}
                        />
                        <span className="block size-10 text-base transition-transform duration-200 ease-out group-hover:-translate-x-1.5 group-hover:scale-110 group-focus-visible:-translate-x-1.5 group-focus-visible:scale-110">
                            <Icon />
                        </span>
                        <span className="pointer-events-none absolute right-full z-10 mr-3 whitespace-nowrap rounded-md bg-primary px-2 py-0.5 text-sm font-semibold text-primary opacity-0 shadow-sm transition duration-200 ease-out group-hover:-translate-x-1.5 group-hover:opacity-100 group-focus-visible:-translate-x-1.5 group-focus-visible:opacity-100">
                            {name}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    )
}
