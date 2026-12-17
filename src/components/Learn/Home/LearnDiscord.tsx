import React from 'react'
import { HedgehogTwoPlayer } from '@posthog/brand/hoggies'
import { Logo } from '@posthog/brand/logo'
import { IconArrowRight, IconX } from '@posthog/icons'
import { IconDiscord } from 'components/OSIcons'
import { ButtonLink } from 'components/UI/Button'
import { Skeleton } from 'components/UI/Skeleton'
import LiveOnDiscord, { LiveDot } from './LiveOnDiscord'
import MemberSpotlight from './MemberSpotlight'
import RecentDiscordConvos from './RecentDiscordConvos'
import { useDiscordLive } from './useDiscordLive'
import { POSTHOG_DISCORD_INVITE_URL } from './useDiscordSessions'

function CrossoverWordmark(): JSX.Element {
    const logoSize = 'h-10 w-[74px]'
    return (
        <h1 className="m-0 flex items-center gap-4">
            <Logo layout="logomark" className={`${logoSize} dark:hidden`} width="auto" title="PostHog" />
            <Logo
                layout="logomark"
                variant="mono"
                color="white"
                className={`hidden ${logoSize} dark:block`}
                width="auto"
                title="PostHog"
            />
            <IconX aria-hidden className="size-6 text-secondary" />
            <span className="flex items-center gap-2.5 text-[#5865F2] dark:text-white">
                <IconDiscord aria-hidden className="size-12" />
                <span className="text-4xl font-bold leading-none tracking-tight">Discord</span>
            </span>
        </h1>
    )
}

function ServerCounts(): JSX.Element | null {
    const { feed, status } = useDiscordLive()
    if (status === 'loading') {
        return <Skeleton aria-hidden className="w-56 max-w-full text-sm leading-snug" />
    }
    if (typeof feed?.online !== 'number' || typeof feed?.members !== 'number') return null
    return (
        <dl className="m-0 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <div className="flex items-center gap-1.5">
                <LiveDot />
                <dd className="m-0 font-bold tabular-nums">{feed.online.toLocaleString('en-US')}</dd>
                <dt className="text-secondary">online</dt>
            </div>
            <div className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-current opacity-40" aria-hidden="true" />
                <dd className="m-0 font-bold tabular-nums">{feed.members.toLocaleString('en-US')}</dd>
                <dt className="text-secondary">members</dt>
            </div>
        </dl>
    )
}

function Hero(): JSX.Element {
    return (
        <header className="grid items-start gap-x-10 gap-y-8 @3xl:grid-cols-[minmax(0,1fr)_auto]">
            <div>
                <CrossoverWordmark />
                <p className="m-0 mt-5 max-w-[48ch] text-pretty text-lg leading-snug text-secondary">
                    Where PostHog builders hang out. Share what you&apos;re shipping, find testers, and cowork with
                    other hogs.
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                    <ButtonLink
                        variant="primary"
                        size="lg"
                        iconEnd={<IconArrowRight />}
                        to={POSTHOG_DISCORD_INVITE_URL}
                        external
                    >
                        Join the server
                    </ButtonLink>
                </div>
                <div className="mt-8 flex min-h-5 items-center">
                    <ServerCounts />
                </div>
            </div>
            <HedgehogTwoPlayer
                title="Two hedgehogs playing a video game together"
                className="hidden h-auto w-64 shrink-0 self-center @3xl:block @5xl:w-72"
            />
        </header>
    )
}

/** The Discord page at `/community/discord`: a hero, who is live on the server (or what is up next), the Discorder of the week, then recent convos. */
export default function LearnDiscord(): JSX.Element {
    return (
        <div className="flex flex-col gap-16 pb-8 pt-2 leading-normal @2xl:pt-6">
            <Hero />
            <LiveOnDiscord />
            <MemberSpotlight />
            <RecentDiscordConvos />
        </div>
    )
}
