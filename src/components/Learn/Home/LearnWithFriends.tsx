import React from 'react'
import { IconDiscord } from 'components/OSIcons'
import OSButton from 'components/OSButton'
import CrackedContributors from './Helpers'
import LiveSessions from './LiveSessions'
import OpenConversations from './OpenConversations'
import ShippingAndLearning from './ShippingAndLearning'
import { POSTHOG_DISCORD_INVITE_URL } from './useDiscordSessions'

function DiscordCard(): JSX.Element {
    return (
        <div className="mt-5 flex flex-col gap-4 rounded-md border border-primary bg-primary p-5 @xl:flex-row @xl:items-center">
            <IconDiscord className="size-10 shrink-0 text-blue" fill="none" stroke="currentColor" strokeWidth={1.2} />
            <div className="min-w-0 flex-1">
                <p className="m-0 text-base font-bold leading-6">PostHog Discord</p>
                <p className="m-0 line-clamp-2 text-sm leading-5 text-secondary">
                    Ask a question, show off a build, or just lurk. The PostHog team hangs out there too.
                </p>
            </div>
            <OSButton
                asLink
                external
                to={POSTHOG_DISCORD_INVITE_URL}
                variant="primary"
                size="md"
                className="shrink-0 self-start whitespace-nowrap @xl:self-auto"
            >
                Join the Discord
            </OSButton>
        </div>
    )
}

export default function LearnWithFriends(): JSX.Element {
    return (
        <section className="leading-normal">
            <h2 className="m-0 text-xl font-bold leading-7">Learn with friends</h2>
            <p className="m-0 mt-1 text-secondary">Other builders, shipping things and asking questions in public.</p>
            <DiscordCard />
            <LiveSessions />
            <ShippingAndLearning />
            <OpenConversations />
            <CrackedContributors />
        </section>
    )
}
