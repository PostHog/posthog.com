import React, { useState } from 'react'
import { IconDiscord } from 'components/OSIcons'
import { Badge } from 'components/UI/Badge'
import { POSTHOG_DISCORD_INVITE_URL } from './useDiscordSessions'

// TODO: Concept only, with made-up threads. Before this shows real Discord threads, we need a privacy decision:
// members were never told the bot reads their messages (see the "Learn + community" feedback doc).
// Options: only threads from an opt-in channel, or only threads that staff start.
interface Convo {
    title: string
    channel: string
    minutesAgo: number
}

const SAMPLE_CONVOS: Convo[] = [
    {
        title: 'Looking for 5 testers for my habit tracker before I launch',
        channel: 'find-testers',
        minutesAgo: 33,
    },
    {
        title: 'Shipped a Slack alert when a big customer stops using a feature',
        channel: 'show-and-tell',
        minutesAgo: 75,
    },
    {
        title: 'How are you all deciding which events to track on day one?',
        channel: 'general',
        minutesAgo: 9 * 60,
    },
    {
        title: 'Week 3 of building in public: first paying user!',
        channel: 'show-and-tell',
        minutesAgo: 26 * 60,
    },
    {
        title: 'Anyone want to pair on a feature flag rollout tomorrow?',
        channel: 'general',
        minutesAgo: 3 * 24 * 60,
    },
]

const ALL = 'all'

function timeAgo(minutes: number): string {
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

/** Concept: the newest threads from the Discord server, on sample data. */
export default function RecentDiscordConvos(): JSX.Element {
    const [channel, setChannel] = useState(ALL)
    const channels = Array.from(new Set(SAMPLE_CONVOS.map((convo) => convo.channel)))
    const convos = SAMPLE_CONVOS.filter((convo) => channel === ALL || convo.channel === channel)

    return (
        <section className="@container mb-12">
            <div className="flex flex-wrap items-center gap-2">
                <h2 className="m-0 text-xl font-bold">Recent convos</h2>
                {/* TODO: Remove this badge when real data replaces the sample (see README, "Discord page: before launch"). */}
                <Badge color="lemon" appearance="soft">
                    Sample data
                </Badge>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
                <FilterPill
                    label="All"
                    count={SAMPLE_CONVOS.length}
                    isActive={channel === ALL}
                    onClick={() => setChannel(ALL)}
                />
                {channels.map((name) => (
                    <FilterPill
                        key={name}
                        label={`#${name}`}
                        count={SAMPLE_CONVOS.filter((convo) => convo.channel === name).length}
                        isActive={channel === name}
                        onClick={() => setChannel(name)}
                    />
                ))}
            </div>

            <ul className="m-0 mt-4 list-none divide-y divide-primary rounded-md border border-primary bg-primary p-0">
                {convos.map((convo) => (
                    <li key={convo.title}>
                        <a
                            href={POSTHOG_DISCORD_INVITE_URL}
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
                                    <span>{timeAgo(convo.minutesAgo)}</span>
                                    <span>#{convo.channel}</span>
                                </span>
                            </span>
                        </a>
                    </li>
                ))}
            </ul>
        </section>
    )
}
