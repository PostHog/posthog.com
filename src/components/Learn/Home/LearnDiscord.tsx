import React from 'react'
import { IconBook, IconBug, IconCalendar, IconChat, IconLaptop, IconLetter, IconMap, IconPresent } from '@posthog/icons'
import { IconDiscord } from 'components/OSIcons'
import Link from 'components/Link'
import OSButton from 'components/OSButton'
import { Badge } from 'components/UI/Badge'
import { Button } from 'components/UI/Button'
import type { DiscordSession } from '../../../api/discord-sessions'
import { Ticket, sessionTicket } from './LiveSessions'
import NextLiveSession from './NextLiveSession'
import { DiscordSessionsStatus, POSTHOG_DISCORD_INVITE_URL, useDiscordSessions } from './useDiscordSessions'

const CALENDAR_PATH = '/api/discord-sessions?format=ics'
const WEEK_LABELS = ['This week', 'Next week']

// Sample until /api/discord-sessions returns the invite's approximate_member_count and approximate_presence_count.
const SAMPLE_SERVER_COUNTS = { members: 1200, online: 150 }

// Sample until the Endpoint returns completed events with user_count, and staff recaps have a source.
const SAMPLE_RECAPS = [
    {
        format: 'Demo day',
        date: '2026-11-26',
        userCount: 24,
        recap: 'Six builders showed what they shipped with PostHog this month: a churn alert in Slack, a feature flag kill switch for a mobile app, and a dashboard that a support team now opens every morning.',
    },
    {
        format: 'Book club',
        date: '2026-11-19',
        userCount: 11,
        recap: 'We finished the chapter on talking to users. The takeaway most people kept: ask about what they did last week, not what they would do.',
    },
    {
        format: 'Coworking hangout',
        date: '2026-11-11',
        userCount: 17,
        recap: 'A quiet one. Two people set up their first experiment, and the team walked through how to read a result that is not significant yet.',
    },
]

const FORMATS = [
    {
        name: 'Coworking hangout',
        icon: <IconLaptop className="size-6 text-brand-blue" />,
        detail: 'Camera optional. Work on your own thing next to the team, and ask whatever comes up.',
    },
    {
        name: 'Book club',
        icon: <IconBook className="size-6 text-brand-purple" />,
        detail: 'Read a chapter before, then talk it through with the team and other builders.',
    },
    {
        name: 'Demo day',
        icon: <IconPresent className="size-6 text-brand-tangerine" />,
        detail: 'Builders show what they shipped with PostHog, a few minutes each, with time for questions.',
    },
]

const HELP_ROUTES = [
    {
        need: 'A question you want answered, and findable later',
        place: 'Forum',
        to: '/forum',
        icon: <IconChat className="size-5 text-brand-purple" />,
    },
    {
        need: 'A chat, a live session, or something you built',
        place: 'Discord',
        to: POSTHOG_DISCORD_INVITE_URL,
        icon: <IconDiscord className="size-5 text-blue" fill="none" stroke="currentColor" strokeWidth={1.2} />,
    },
    {
        need: 'A bug, or something that is broken',
        place: 'Support',
        to: '/support',
        icon: <IconBug className="size-5 text-brand-red" />,
    },
    {
        need: 'A feature request',
        place: 'Roadmap',
        to: '/roadmap',
        icon: <IconMap className="size-5 text-brand-teal" />,
    },
    {
        need: 'A ban, or a complaint about moderation',
        place: 'community@posthog.com',
        to: 'mailto:community@posthog.com',
        icon: <IconLetter className="size-5 text-brand-tangerine" />,
    },
]

interface ScheduledStart {
    key: string
    session: DiscordSession
    weekIndex: number
}

const localMidnightMs = (date: Date, dayShift: number): number =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate() + dayShift).getTime()

function listStartsInTwoWeeks(sessions: DiscordSession[], nowMs: number): ScheduledStart[] {
    const now = new Date(nowMs)
    const daysSinceMonday = (now.getDay() + 6) % 7
    const nextWeekStartMs = localMidnightMs(now, 7 - daysSinceMonday)
    const twoWeeksEndMs = localMidnightMs(now, 14 - daysSinceMonday)
    return sessions
        .flatMap((session) =>
            session.startTimes.map((startsAt, index) => ({
                key: `${session.id}-${startsAt}`,
                session: {
                    ...session,
                    startTimes: session.startTimes.slice(index),
                    isLive: session.isLive && index === 0,
                },
                weekIndex: Date.parse(startsAt) < nextWeekStartMs ? 0 : 1,
            }))
        )
        .filter(({ session }) => Date.parse(session.startTimes[0]) < twoWeeksEndMs)
        .sort((first, second) => Date.parse(first.session.startTimes[0]) - Date.parse(second.session.startTimes[0]))
}

function SampleBadge(): JSX.Element {
    return (
        <Badge color="lemon" appearance="soft">
            Sample data
        </Badge>
    )
}

function ServerCount({ value, label }: { value: number; label: string }): JSX.Element {
    return (
        <div className="flex min-w-0 flex-col-reverse">
            <dt className="text-sm text-secondary">{label}</dt>
            <dd className="m-0 text-2xl font-bold tabular-nums leading-8">{value.toLocaleString('en-US')}</dd>
        </div>
    )
}

function subscribeToCalendar(): void {
    window.location.href = `webcal://${window.location.host}${CALENDAR_PATH}`
}

function ScheduleWeek({ label, tickets }: { label: string; tickets: React.ReactNode[] }): JSX.Element {
    return (
        <div className="min-w-0">
            <h3 className="m-0 text-base font-bold">{label}</h3>
            {tickets.length === 0 && <p className="mb-0 mt-2 text-secondary">Nothing scheduled.</p>}
            {tickets.length > 0 && (
                <ul className="m-0 mt-3 grid max-w-xl list-none grid-cols-1 gap-4 p-1">{tickets}</ul>
            )}
        </div>
    )
}

function Schedule({ starts, status }: { starts: ScheduledStart[]; status: DiscordSessionsStatus }): JSX.Element {
    return (
        <section className="@container">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="m-0 text-xl font-bold">Live sessions</h2>
                <div className="flex items-center gap-3">
                    <a href={CALENDAR_PATH} className="text-sm font-semibold text-primary hover:underline">
                        .ics file
                    </a>
                    <Button
                        size="sm"
                        appearance="outline"
                        icon={<IconCalendar className="size-4" />}
                        onClick={subscribeToCalendar}
                    >
                        Subscribe
                    </Button>
                </div>
            </div>
            <NextLiveSession />
            {status === 'loaded' && (
                <>
                    <p className="mb-0 mt-8 text-secondary">Times are in your time zone.</p>
                    <div className="mt-4 grid gap-6 @4xl:grid-cols-2">
                        {WEEK_LABELS.map((label, weekIndex) => (
                            <ScheduleWeek
                                key={label}
                                label={label}
                                tickets={starts
                                    .filter((start) => start.weekIndex === weekIndex)
                                    .map(({ key, session }) => (
                                        <li key={key}>
                                            <Ticket content={sessionTicket(session, false)} isLoading={false} />
                                        </li>
                                    ))}
                            />
                        ))}
                    </div>
                </>
            )}
        </section>
    )
}

function Formats(): JSX.Element {
    return (
        <section className="mt-12">
            <div className="flex items-center gap-2">
                <h2 className="m-0 text-xl font-bold">Formats</h2>
                <SampleBadge />
            </div>
            <ul className="m-0 mt-4 grid list-none gap-6 p-0 @2xl:grid-cols-3">
                {FORMATS.map(({ name, icon, detail }) => (
                    <li key={name} className="border-t border-primary pt-4">
                        {icon}
                        <h3 className="m-0 mt-2 text-base font-bold">{name}</h3>
                        <p className="m-0 mt-1 text-sm text-secondary">{detail}</p>
                    </li>
                ))}
            </ul>
        </section>
    )
}

const formatRecapDate = (date: string, options: Intl.DateTimeFormatOptions): string =>
    new Intl.DateTimeFormat('en-US', { ...options, timeZone: 'UTC' }).format(new Date(date))

function Recaps(): JSX.Element {
    return (
        <section className="mt-12">
            <div className="flex items-center gap-2">
                <h2 className="m-0 text-xl font-bold">Recaps</h2>
                <SampleBadge />
            </div>
            <ol className="m-0 mt-4 list-none divide-y divide-primary border-y border-primary p-0">
                {SAMPLE_RECAPS.map(({ format, date, userCount, recap }) => (
                    <li key={`${format}-${date}`} className="flex gap-5 py-4">
                        <time dateTime={date} className="flex w-12 shrink-0 flex-col items-center text-center">
                            <span className="text-2xl font-bold leading-none tabular-nums">
                                {formatRecapDate(date, { day: 'numeric' })}
                            </span>
                            <span className="text-xs font-bold uppercase tracking-widest text-secondary">
                                {formatRecapDate(date, { month: 'short' })}
                            </span>
                        </time>
                        <div className="min-w-0">
                            <p className="m-0 text-base font-bold">
                                {format}
                                <span className="font-normal text-secondary"> · {userCount} went</span>
                            </p>
                            <p className="m-0 mt-1 max-w-2xl text-secondary">{recap}</p>
                        </div>
                    </li>
                ))}
            </ol>
        </section>
    )
}

function Server(): JSX.Element {
    return (
        <section className="mt-12">
            <div className="flex items-center gap-2">
                <h2 className="m-0 text-xl font-bold">On the server</h2>
                <SampleBadge />
            </div>
            <dl className="m-0 mt-4 flex flex-wrap items-end gap-x-8 gap-y-4">
                <ServerCount value={SAMPLE_SERVER_COUNTS.members} label="members" />
                <ServerCount value={SAMPLE_SERVER_COUNTS.online} label="online now" />
                <OSButton asLink external to={POSTHOG_DISCORD_INVITE_URL} variant="primary" size="md">
                    Join the Discord
                </OSButton>
            </dl>
        </section>
    )
}

function WhereToAsk(): JSX.Element {
    return (
        <section className="mt-12">
            <h2 className="m-0 text-xl font-bold">Where to ask what</h2>
            <ul className="m-0 mt-4 list-none divide-y divide-primary rounded-md border border-primary bg-primary p-0">
                {HELP_ROUTES.map(({ need, place, to, icon }) => (
                    <li key={place} className="flex flex-col gap-1 px-4 py-3 @xl:flex-row @xl:items-center">
                        <span className="min-w-0 flex-1 text-secondary">{need}</span>
                        <Link
                            to={to}
                            className="inline-flex items-center gap-2 font-bold !text-primary hover:underline @xl:w-64"
                        >
                            {icon}
                            {place}
                        </Link>
                    </li>
                ))}
            </ul>
            <h3 className="m-0 mt-8 text-base font-bold">Rules</h3>
            <ul className="mb-0 mt-2 list-disc space-y-1 pl-5 text-secondary">
                <li>
                    The <Link to="/docs/contribute/code-of-conduct">code of conduct</Link> applies everywhere, to the
                    PostHog team too.
                </li>
                <li>No spam, and no promotion nobody asked for.</li>
                <li>Hateful content or abuse aimed at a person gets a ban, with no warning.</li>
                <li>Discord is not a support channel. If you're blocked, go to support.</li>
            </ul>
        </section>
    )
}

/** The Discord page at `/learn/discord`, with no hero: live sessions (the next one, then 2 weeks), formats, recaps, server counts, and where to ask what. */
export default function LearnDiscord(): JSX.Element {
    const { sessions, status } = useDiscordSessions()
    const starts = listStartsInTwoWeeks(sessions, Date.now())
    return (
        <>
            <Schedule starts={starts} status={status} />
            <Formats />
            <Recaps />
            <Server />
            <WhereToAsk />
        </>
    )
}
