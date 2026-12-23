import React, { useState } from 'react'
import { IconArrowRight, IconArrowUpRight } from '@posthog/icons'
import { IconDiscord } from 'components/OSIcons'
import { Button } from 'components/UI/Button'
import { Card } from 'components/UI/Card'
import { RelativeTime } from 'components/UI/RelativeTime'
import { Skeleton } from 'components/UI/Skeleton'
import { sectionHeading } from './LiveOnDiscord'
import { POSTHOG_DISCORD_INVITE_URL } from './useDiscordSessions'
import { useDiscordLive } from './useDiscordLive'

// Titles come from the Discord bot: the first line of recent messages and forum post titles in a few public
// channels (the bot's PUBLIC_CONVO_CHANNEL_IDS). No member names or avatars. Members were told in the server
// and in the terms. A deleted or renamed message leaves this list within a minute or two.
const ALL = 'all'
const SKELETON_ROWS = 5

function FilterPill({
    label,
    count,
    isActive,
    onClick,
}: {
    label: string
    count: number
    isActive: boolean
    onClick: () => void
}): JSX.Element {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-pressed={isActive}
            className={`flex items-center gap-2 rounded-md border px-3 py-1 text-sm ${
                isActive ? 'border-primary bg-primary font-bold' : 'border-dashed border-primary text-secondary'
            }`}
        >
            {label}
            <span className="tabular-nums">{count}</span>
        </button>
    )
}

/** The newest conversations from a few public channels in the Discord server. */
export default function RecentDiscordConvos(): JSX.Element | null {
    const [channel, setChannel] = useState(ALL)
    const filterBy = (name: string) => {
        if (name === channel) return
        setChannel(name)
        window.posthog?.capture('learn_community_action', { action: 'discord_channel_filter', channel: name })
    }
    const { feed, status } = useDiscordLive()
    const all = feed?.convos ?? []
    const channels = Array.from(new Set(all.map((convo) => convo.channelName)))
    const convos = all.filter((convo) => channel === ALL || convo.channelName === channel)

    return (
        <section>
            <h2 className={`${sectionHeading} mb-5`}>Recent convos</h2>

            {status === 'loading' && (
                <Card.Root
                    aria-hidden
                    appearance="glass"
                    padding="none"
                    className="divide-y divide-[rgb(var(--text-primary)/0.1)]"
                >
                    {Array.from({ length: SKELETON_ROWS }, (_, position) => (
                        <div key={position} className="flex items-center gap-4 px-5 py-3.5">
                            <Skeleton className="flex-1 text-base" />
                            <Skeleton className="w-24 text-sm" />
                        </div>
                    ))}
                </Card.Root>
            )}
            {status !== 'loading' && all.length === 0 && (
                <p className="m-0 text-secondary">
                    Nothing to show right now.{' '}
                    <a href={POSTHOG_DISCORD_INVITE_URL} target="_blank" rel="noreferrer">
                        See what&apos;s happening in the Discord
                    </a>
                    .
                </p>
            )}
            {all.length > 0 && (
                <>
                    <div className="mb-4 flex flex-wrap gap-2">
                        <FilterPill
                            label="All"
                            count={all.length}
                            isActive={channel === ALL}
                            onClick={() => filterBy(ALL)}
                        />
                        {channels.map((name) => (
                            <FilterPill
                                key={name}
                                label={`#${name}`}
                                count={all.filter((convo) => convo.channelName === name).length}
                                isActive={channel === name}
                                onClick={() => filterBy(name)}
                            />
                        ))}
                    </div>

                    <Card.Root appearance="glass" padding="none" className="overflow-hidden">
                        <ul className="m-0 list-none divide-y divide-[rgb(var(--text-primary)/0.1)] p-0">
                            {convos.map((convo) => (
                                <li key={convo.id}>
                                    <a
                                        href={convo.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="group flex items-center gap-4 px-5 py-3.5 !text-primary !no-underline transition-colors duration-150 ease-out hover:bg-[rgb(var(--text-primary)/0.05)] motion-reduce:transition-none"
                                    >
                                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#5865F2]/15 text-[#5865F2] dark:bg-white/10 dark:text-white">
                                            <IconDiscord aria-hidden className="size-5" />
                                        </span>
                                        <span className="min-w-0 flex-1">
                                            <span className="block truncate font-semibold decoration-dotted underline-offset-4 group-hover:underline">
                                                {convo.title}
                                            </span>
                                            <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-secondary">
                                                <span>#{convo.channelName}</span>
                                                <span aria-hidden>·</span>
                                                <RelativeTime date={convo.createdAt} tooltip={false} tabIndex={-1} />
                                            </span>
                                        </span>
                                        <span className="hidden shrink-0 items-center gap-1 text-sm font-semibold text-secondary transition-colors duration-150 ease-out group-hover:text-primary motion-reduce:transition-none @2xl:flex">
                                            Reply in Discord
                                            <IconArrowUpRight aria-hidden className="size-4" />
                                        </span>
                                    </a>
                                </li>
                            ))}
                        </ul>
                        <Card.StatusBar className="justify-between gap-3 px-5 py-2.5">
                            <span>Getting massive FOMO yet?</span>
                            <Button
                                external
                                to={POSTHOG_DISCORD_INVITE_URL}
                                variant="primary"
                                size="sm"
                                iconEnd={<IconArrowRight />}
                            >
                                Join the server
                            </Button>
                        </Card.StatusBar>
                    </Card.Root>
                </>
            )}
        </section>
    )
}
