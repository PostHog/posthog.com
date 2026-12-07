import React from 'react'
import { IconCalendar, IconChat } from '@posthog/icons'
import { IconDiscord } from 'components/OSIcons'
import Link from 'components/Link'
import ThankYou from './Helpers'
import InPersonEvents from './InPersonEvents'
import LastSessionRecap from './LastSessionRecap'
import LiveSessions from './LiveSessions'
import OpenConversations from './OpenConversations'
import ShippingAndLearning from './ShippingAndLearning'

const DOORS = [
    {
        name: 'Forum',
        to: '/learn/forum',
        icon: <IconChat className="size-7 text-brand-purple" />,
        purpose: 'Ask and answer',
    },
    {
        name: 'Discord',
        to: '/learn/discord',
        icon: <IconDiscord className="size-7 text-blue" fill="none" stroke="currentColor" strokeWidth={1.2} />,
        purpose: 'Hang out live',
    },
    {
        name: 'Events',
        to: '/events',
        icon: <IconCalendar className="size-7 text-brand-tangerine" />,
        purpose: 'Meet in person',
    },
]

function Door({ door }: { door: (typeof DOORS)[number] }): JSX.Element {
    return (
        <li className="[perspective:60rem]">
            <Link
                to={door.to}
                className="relative flex h-44 origin-left flex-col rounded-b-sm rounded-t-[3rem] border-2 border-primary bg-white p-3 !text-primary !no-underline outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue dark:bg-dark motion-safe:transition-transform motion-safe:hover:[transform:rotateY(-12deg)] motion-safe:focus-visible:[transform:rotateY(-12deg)]"
            >
                <span className="flex flex-1 flex-col items-center justify-center gap-1 rounded-t-[2.25rem] border border-primary px-4 text-center">
                    {door.icon}
                    <span className="text-lg font-bold leading-6">{door.name}</span>
                    <span className="text-sm leading-5 text-secondary">{door.purpose}</span>
                </span>
                <span aria-hidden="true" className="mt-2 h-6 rounded-sm border border-primary bg-accent" />
                <span
                    aria-hidden="true"
                    className="absolute right-3 top-[58%] size-2.5 rounded-full border border-primary bg-accent"
                />
            </Link>
        </li>
    )
}

export default function LearnWithFriends(): JSX.Element {
    return (
        <section className="@container leading-normal">
            <h2 className="m-0 text-xl font-bold leading-7">Learn with friends</h2>
            <ul className="m-0 mt-5 grid list-none grid-cols-1 gap-4 p-0 @lg:grid-cols-3">
                {DOORS.map((door) => (
                    <Door key={door.name} door={door} />
                ))}
            </ul>
            <LiveSessions />
            <LastSessionRecap />
            <ShippingAndLearning />
            <OpenConversations />
            <ThankYou />
            <InPersonEvents />
        </section>
    )
}
