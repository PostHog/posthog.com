import React from 'react'
import { IconBook, IconCode, IconCursorClick, IconVideoCamera } from '@posthog/icons'
import Link from 'components/Link'
import { Card } from 'components/UI/Card'

interface Way {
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
        line: 'Paste into your coding agent and learn PostHog with AI.',
    },
    {
        word: 'Play',
        to: '/learn/playground',
        icon: <IconCursorClick className="text-brand-green-darker" />,
        line: 'Click around Twig, a demo site with PostHog inside.',
    },
]

/**
 * The Learn home's row of ways into its content: Read, Watch, Prompt, and Play. Each is a word with the same icon and
 * colour as its sidebar item and one line, and the whole thing links to that page.
 */
export default function WaysIn(): JSX.Element {
    return (
        <ul
            data-learn-area="ways_in"
            className="m-0 grid list-none grid-cols-1 gap-4 p-0 @md:grid-cols-2 @3xl:-mb-5 @3xl:grid-cols-4 @3xl:px-6"
        >
            {LEARN_WAYS.map((way) => (
                <li
                    key={way.word}
                    className="transition-transform duration-150 ease-out motion-reduce:transition-none @3xl:hover:-translate-y-2"
                >
                    <Link
                        to={way.to}
                        wrapperClassName="block h-full"
                        className="group block h-full !text-primary !no-underline"
                    >
                        <Card.Root appearance="glass" className="h-full gap-2 hover:[--ui-card-edge:0.4] @3xl:pb-9">
                            <Card.TitleBar icon={way.icon}>
                                <span className="decoration-dotted group-hover:underline">{way.word}</span>
                            </Card.TitleBar>
                            <Card.Description className="min-h-[2lh] text-base leading-snug">
                                {way.line}
                            </Card.Description>
                        </Card.Root>
                    </Link>
                </li>
            ))}
        </ul>
    )
}
