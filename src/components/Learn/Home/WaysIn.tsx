import React from 'react'
import { IconBook, IconCode, IconCursorClick, IconVideoCamera } from '@posthog/icons'
import Link from 'components/Link'

export interface Way {
    word: string
    to: string
    icon: React.ReactNode
    line: React.ReactNode
}

const LEARN_WAYS: Way[] = [
    {
        word: 'Read',
        to: '/learn/pocket-guides',
        icon: <IconBook className="text-brand-purple" />,
        line: 'Pocket guides on building products, small enough to finish.',
    },
    {
        word: 'Watch',
        to: '/learn/videos',
        icon: <IconVideoCamera className="text-brand-tangerine" />,
        line: 'Short video lessons on PostHog products.',
    },
    {
        word: 'Prompt',
        to: '/learn/prompts',
        icon: <IconCode className="text-brand-blue" />,
        line: 'Paste into your coding agent and learn PostHog alongside AI.',
    },
    {
        word: 'Play',
        to: '/learn/playground',
        icon: <IconCursorClick className="text-brand-green-darker" />,
        line: 'Click around Twig, a demo site with PostHog inside.',
    },
]

/**
 * A row of ways into a section: the Learn home's Read, Watch, Prompt, and Play by default, or the Community page's own. Each is a
 * word with the same icon and colour as its sidebar item and one line, and the whole thing links to that page.
 */
export default function WaysIn({ ways = LEARN_WAYS }: { ways?: Way[] }): JSX.Element {
    return (
        <ul className="m-0 grid list-none grid-cols-1 gap-x-8 gap-y-7 p-0 @md:grid-cols-2 @3xl:grid-cols-4">
            {ways.map((way) => (
                <li key={way.word}>
                    <Link to={way.to} className="group flex flex-col gap-2 !text-primary !no-underline">
                        <span className="flex items-center gap-2 [&_svg]:size-6">
                            {way.icon}
                            <span className="text-xl font-bold leading-tight group-hover:underline">{way.word}</span>
                        </span>
                        <span className="min-h-[2lh] text-base leading-snug text-secondary">{way.line}</span>
                    </Link>
                </li>
            ))}
        </ul>
    )
}
