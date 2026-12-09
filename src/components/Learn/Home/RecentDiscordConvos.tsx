import React, { useState } from 'react'
import { IconDiscord } from 'components/OSIcons'
import { POSTHOG_DISCORD_INVITE_URL } from './useDiscordSessions'
import { useDiscordLive } from './useDiscordLive'

// Titles come from the Discord bot: the first line of recent messages and forum post titles in a few public
// channels (the bot's PUBLIC_CONVO_CHANNEL_IDS). No member names or avatars. Members were told in the server
// and in the terms. A deleted or renamed message leaves this list within a minute or two.
const ALL = 'all'

const MINUTE_MS = 60 * 1000

export function timeAgo(createdAt: string): string {
    const minutes = Math.max(0, Math.floor((Date.now() - Date.parse(createdAt)) / MINUTE_MS))
    if (minutes < 60) return `${minutes}m ago`
    if (minutes < 24 * 60) return `${Math.floor(minutes / 60)}h ago`
    return `${Math.floor(minutes / (24 * 60))}d ago`
}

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
    const { feed, status } = useDiscordLive()
    const all = feed?.convos ?? []
    const channels = Array.from(new Set(all.map((convo) => convo.channelName)))
    const convos = all.filter((convo) => channel === ALL || convo.channelName === channel)

    return (
        <section className="@container mb-12">
            <h2 className="m-0 text-xl font-bold">Recent convos</h2>

            {all.length === 0 ? (
                <p className="m-0 mt-2 text-secondary">
                    {status === 'loading' ? (
                        'Loading…'
                    ) : (
                        <>
                            Nothing to show right now.{' '}
                            <a href={POSTHOG_DISCORD_INVITE_URL} target="_blank" rel="noreferrer">
                                See what's happening in the Discord
                            </a>
                            .
                        </>
                    )}
                </p>
            ) : (
                <>
                    <div className="mt-4 flex flex-wrap gap-2">
                        <FilterPill
                            label="All"
                            count={all.length}
                            isActive={channel === ALL}
                            onClick={() => setChannel(ALL)}
                        />
                        {channels.map((name) => (
                            <FilterPill
                                key={name}
                                label={`#${name}`}
                                count={all.filter((convo) => convo.channelName === name).length}
                                isActive={channel === name}
                                onClick={() => setChannel(name)}
                            />
                        ))}
                    </div>

                    <ul className="m-0 mt-4 list-none divide-y divide-primary rounded-md border border-primary bg-primary p-0">
                        {convos.map((convo) => (
                            <li key={convo.id}>
                                <a
                                    href={convo.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex items-center gap-4 px-4 py-3 !text-primary hover:bg-accent"
                                >
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-accent">
                                        {/* Discord's guidelines allow its logo in its own blurple, or in black or white. We use the text color. */}
                                        <IconDiscord className="size-5 text-primary" />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate font-semibold">{convo.title}</span>
                                        <span className="mt-1 flex flex-wrap items-center gap-2 text-sm text-secondary">
                                            <span>{timeAgo(convo.createdAt)}</span>
                                            <span>#{convo.channelName}</span>
                                        </span>
                                    </span>
                                </a>
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </section>
    )
}
