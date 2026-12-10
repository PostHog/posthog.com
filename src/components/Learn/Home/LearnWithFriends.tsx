import React from 'react'
import { IconChat, IconRocket } from '@posthog/icons'
import { IconDiscord } from 'components/OSIcons'
import ThankYou from './Helpers'
import { useWaitingConversations } from './OpenConversations'
import { useDiscordLive } from './useDiscordLive'
import WaysIn from './WaysIn'

const NAMED_ASKER_LIMIT = 2
const SHIPPING_TOPIC_SLUG = 'shipping-and-learning'

function ForumLine(): JSX.Element {
    const { conversations, hasSettled } = useWaitingConversations()
    const askerNames = conversations.flatMap(({ attributes }) => {
        const firstName = attributes.profile?.data?.attributes.firstName
        return firstName ? [firstName] : []
    })
    if (!hasSettled || askerNames.length === 0) return <>Answer a question, or ask your own.</>
    const namedAskers = askerNames.slice(0, NAMED_ASKER_LIMIT)
    const otherAskerCount = askerNames.length - namedAskers.length
    return (
        <>
            {namedAskers.join(' and ')}
            {otherAskerCount > 0 && ` and ${otherAskerCount} more`} {askerNames.length === 1 ? 'is' : 'are'} waiting for
            a reply.
        </>
    )
}

function DiscordLine(): JSX.Element {
    const { feed } = useDiscordLive()
    if (typeof feed?.online !== 'number') return <>Live sessions and coworking on the Discord.</>
    return <>{feed.online.toLocaleString('en-US')} builders online now, plus live sessions.</>
}

export default function LearnWithFriends(): JSX.Element {
    return (
        <section className="@container leading-normal">
            <h2 className="m-0 text-xl font-bold leading-7">Community</h2>
            <div className="mt-6">
                <WaysIn
                    ways={[
                        {
                            word: 'Ask',
                            to: '/learn/forum',
                            icon: <IconChat className="text-brand-purple" />,
                            line: <ForumLine />,
                        },
                        {
                            word: 'Hang out',
                            to: '/learn/discord',
                            icon: (
                                <IconDiscord
                                    className="text-blue"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth={1.2}
                                />
                            ),
                            line: <DiscordLine />,
                        },
                        {
                            word: 'Share',
                            to: `/forum/t/${SHIPPING_TOPIC_SLUG}`,
                            icon: <IconRocket className="text-brand-tangerine" />,
                            line: 'Post what you built and what you learned.',
                        },
                    ]}
                />
            </div>
            <ThankYou />
        </section>
    )
}
