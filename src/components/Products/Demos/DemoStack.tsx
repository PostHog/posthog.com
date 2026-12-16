import React, { useState } from 'react'
import { IconBrowser, IconTerminal } from '@posthog/icons'
import { IconMCP, IconSlack } from 'components/OSIcons'
import WebDemo from './WebDemo'
import SlackDemo from './SlackDemo'
import CLIDemo from './CLIDemo'
import MCPDemo from './MCPDemo'

const SURFACES: { name: string; Icon: typeof IconBrowser; Demo?: () => JSX.Element }[] = [
    { name: 'Web', Icon: IconBrowser, Demo: WebDemo },
    { name: 'Slack', Icon: IconSlack, Demo: SlackDemo },
    { name: 'CLI', Icon: IconTerminal, Demo: CLIDemo },
    { name: 'MCP', Icon: IconMCP, Demo: MCPDemo },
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

const Preview = ({ name, Icon, Demo }: (typeof SURFACES)[number]): JSX.Element =>
    Demo ? (
        <Demo />
    ) : (
        <span className="flex h-full flex-col items-center justify-center gap-2 text-secondary">
            <Icon className="size-8" />
            <span className="text-sm font-semibold">{name} demo</span>
        </span>
    )

export default function DemoStack(): JSX.Element {
    const [stacked, setStacked] = useState(false)
    const [order, setOrder] = useState(SURFACES.map((_, index) => index))

    const select = (index: number) => {
        if (stacked && order[0] === index) return setStacked(false)
        setOrder([index, ...order.filter((other) => other !== index)])
        setStacked(true)
    }

    return (
        <div className="relative aspect-[8/5] w-full">
            {SURFACES.map((surface, index) => {
                const rank = order.indexOf(index)
                return (
                    <button
                        key={surface.name}
                        type="button"
                        aria-label={`${surface.name} demo`}
                        aria-pressed={stacked && rank === 0}
                        onClick={() => select(index)}
                        style={{ zIndex: SURFACES.length - rank }}
                        className={`absolute overflow-hidden rounded-md border border-primary bg-primary text-left shadow-md transition-[inset,transform,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-lg focus-visible:-translate-y-1 focus-visible:shadow-lg ${
                            stacked ? STACKED[rank] : SPREAD[index]
                        }`}
                    >
                        <Preview {...surface} />
                    </button>
                )
            })}
        </div>
    )
}
