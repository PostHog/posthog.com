import React from 'react'
import { IconDiscord } from 'components/OSIcons'
import Link from 'components/Link'
import { Skeleton } from 'components/UI/Skeleton'
import type { DiscordSession } from '../../../api/discord-sessions'
import {
    DiscordSessionsStatus,
    FALLBACK_COPY,
    POSTHOG_DISCORD_INVITE_URL,
    PLACEHOLDER_SESSION,
    PLACEHOLDER_TIME_LABELS,
    SessionTimeLabels,
    describePlace,
    labelSessionTime,
    useDiscordSessions,
} from './useDiscordSessions'

const NOTCH = '0.5rem'
const WEEK_MS = 7 * 24 * 60 * 60 * 1000

function notchAt(x: string): React.CSSProperties {
    const hole = (y: string) =>
        `radial-gradient(circle at ${x} ${y}, transparent ${NOTCH}, #000 calc(${NOTCH} + 0.5px))`
    const image = `${hole('0')}, ${hole('100%')}`
    return { maskImage: image, WebkitMaskImage: image, maskComposite: 'intersect', WebkitMaskComposite: 'source-in' }
}

const paper =
    '[background-color:color-mix(in_srgb,theme(colors.creamsicle)_40%,theme(colors.white))] text-brown dark:bg-brown dark:text-brown-dark'
const fadedInk = 'text-brown/60 dark:text-brown-dark/60'
const shadow = '[filter:drop-shadow(0_2px_3px_theme(colors.brown/20%))] dark:[filter:none]'
const stubFace = `flex h-full w-16 flex-col items-center gap-2 rounded-r-md border-l-2 border-dashed border-brown/30 py-3 dark:border-brown-dark/30 ${paper}`

function LiveStamp(): JSX.Element {
    return (
        <span className="pointer-events-none absolute bottom-3 right-4 -rotate-[8deg] rounded-sm border-2 border-blue px-1.5 text-xl font-bold uppercase tracking-widest text-blue opacity-80 mix-blend-multiply dark:mix-blend-normal">
            Live
        </span>
    )
}

function DateBlock({ labels, isLoading }: { labels: SessionTimeLabels; isLoading: boolean }): JSX.Element {
    return (
        <>
            <Skeleton loading={isLoading} className="flex flex-col items-center">
                <span className="text-xs font-bold uppercase tracking-widest">{labels.weekday}</span>
                <span className="text-3xl font-bold leading-none tabular-nums">{labels.day}</span>
                <span className="text-xs font-bold uppercase tracking-widest">{labels.month}</span>
            </Skeleton>
            <Skeleton loading={isLoading} className="mt-2 flex flex-col items-center">
                <span className="text-sm font-bold tabular-nums">{labels.time}</span>
                <span className={`text-xs ${fadedInk}`}>{labels.timeZone}</span>
            </Skeleton>
        </>
    )
}

interface TicketContent {
    dateBlock: React.ReactNode
    serial: string
    title: string
    place: string
    note: string | null
    isLive: boolean
    joinUrl: string
    joinLabel: string
}

function TicketBody({ content, isLoading }: { content: TicketContent; isLoading: boolean }): JSX.Element {
    return (
        <div className={`relative flex min-w-0 flex-1 rounded-l-md py-3 pl-3 pr-4 ${paper}`} style={notchAt('100%')}>
            <div className="flex w-20 shrink-0 flex-col items-center justify-center border-r border-brown/15 pr-3 text-center dark:border-brown-dark/15">
                {content.dateBlock}
            </div>
            <div className="flex min-w-0 flex-1 flex-col pl-4">
                <Skeleton loading={isLoading} className="flex items-center gap-2">
                    <span
                        className={`min-w-0 flex-1 truncate text-xs uppercase tabular-nums tracking-wider ${fadedInk}`}
                    >
                        {content.serial}
                    </span>
                    <IconDiscord className="size-4 shrink-0" />
                </Skeleton>
                <Skeleton loading={isLoading}>
                    <h3 className="m-0 mt-1 line-clamp-1 text-base font-bold">{content.title}</h3>
                </Skeleton>
                <Skeleton loading={isLoading}>
                    <p className="m-0 truncate text-sm font-semibold">{content.place}</p>
                </Skeleton>
                <Skeleton loading={isLoading} className="h-[1lh] text-sm">
                    <p className={`m-0 truncate ${fadedInk}`}>{content.note}</p>
                </Skeleton>
                <span className="mt-auto text-xs font-bold uppercase tracking-widest">Admit one</span>
            </div>
            {content.isLive && !isLoading && <LiveStamp />}
        </div>
    )
}

function StubLabel(): JSX.Element {
    return (
        <>
            <IconDiscord className="size-5 shrink-0" />
            <span className="text-base font-bold [writing-mode:vertical-rl]">Join</span>
        </>
    )
}

function TicketStub({ content, isLoading }: { content: TicketContent; isLoading: boolean }): JSX.Element {
    if (isLoading) {
        return (
            <div className="shrink-0">
                <div className={stubFace} style={notchAt('0')}>
                    <Skeleton loading className="flex flex-col items-center gap-2">
                        <StubLabel />
                    </Skeleton>
                </div>
            </div>
        )
    }
    return (
        <a
            href={content.joinUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={content.joinLabel}
            className="group/stub shrink-0 rounded-r-md !no-underline outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue motion-safe:transition-transform motion-safe:hover:translate-x-[3px] motion-safe:hover:transition-none motion-safe:focus-visible:translate-x-[3px] motion-safe:focus-visible:transition-none"
        >
            <div
                className={`${stubFace} motion-reduce:group-hover/stub:border-brown motion-reduce:group-focus-visible/stub:border-brown dark:motion-reduce:group-hover/stub:border-brown-dark dark:motion-reduce:group-focus-visible/stub:border-brown-dark`}
                style={notchAt('0')}
            >
                <StubLabel />
            </div>
        </a>
    )
}

function Ticket({ content, isLoading }: { content: TicketContent; isLoading: boolean }): JSX.Element {
    return (
        <div className={`flex h-40 ${shadow}`}>
            <TicketBody content={content} isLoading={isLoading} />
            <TicketStub content={content} isLoading={isLoading} />
        </div>
    )
}

function sessionTicket(session: DiscordSession, isLoading: boolean): TicketContent {
    const labels = isLoading ? PLACEHOLDER_TIME_LABELS : labelSessionTime(session)
    return {
        dateBlock: <DateBlock labels={labels} isLoading={isLoading} />,
        serial: `${session.name} · ${labels.date}`,
        title: session.name,
        place: describePlace(session),
        note: labels.repeat,
        isLive: session.isLive,
        joinUrl: session.url,
        joinLabel: `Join ${session.name} on Discord`,
    }
}

function fallbackTicket(status: 'empty' | 'failed'): TicketContent {
    return {
        dateBlock: <span className="text-xs font-bold uppercase tracking-widest">General admission</span>,
        serial: 'PostHog Discord',
        title: FALLBACK_COPY[status].title,
        place: FALLBACK_COPY[status].detail,
        note: null,
        isLive: false,
        joinUrl: POSTHOG_DISCORD_INVITE_URL,
        joinLabel: 'Join the PostHog Discord',
    }
}

function keepThisWeek(
    sessions: DiscordSession[],
    status: DiscordSessionsStatus
): { sessions: DiscordSession[]; status: DiscordSessionsStatus } {
    if (status !== 'loaded') return { sessions, status }
    const weekEndsAtMs = Date.now() + WEEK_MS
    const sessionsThisWeek = sessions.filter((session) => Date.parse(session.startTimes[0]) < weekEndsAtMs)
    return { sessions: sessionsThisWeek, status: sessionsThisWeek.length > 0 ? 'loaded' : 'empty' }
}

/** Discord sessions starting in the next 7 days as admission tickets, one per event. Empty and failed feeds keep one fallback ticket, so the section never changes height. */
export default function LiveSessions(): JSX.Element {
    const feed = useDiscordSessions()
    const { sessions, status } = keepThisWeek(feed.sessions, feed.status)
    const isLoading = status === 'loading'
    const tickets =
        status === 'empty' || status === 'failed'
            ? [{ key: status, content: fallbackTicket(status) }]
            : (isLoading ? [PLACEHOLDER_SESSION] : sessions).map((session) => ({
                  key: session.id,
                  content: sessionTicket(session, isLoading),
              }))
    return (
        <section className="@container not-prose mt-12" aria-busy={isLoading}>
            <div className="flex items-baseline justify-between gap-4">
                <h2 className="m-0 text-xl font-bold">This week</h2>
                <Link
                    to="/learn/discord"
                    className="shrink-0 whitespace-nowrap text-sm font-semibold text-primary hover:underline"
                >
                    All sessions &rarr;
                </Link>
            </div>
            <ul className="m-0 mt-4 grid list-none snap-x snap-mandatory auto-cols-[92%] grid-flow-col gap-4 overflow-x-auto p-1 pb-2 [scrollbar-width:none] @2xl:auto-cols-[78%]">
                {tickets.map(({ key, content }) => (
                    <li key={key} className="snap-start">
                        <Ticket content={content} isLoading={isLoading} />
                    </li>
                ))}
            </ul>
        </section>
    )
}
