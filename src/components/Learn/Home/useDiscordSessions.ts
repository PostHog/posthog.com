import useSWR from 'swr'
import { fetchJson } from 'lib/discord'
import { useSyncExternalStore } from 'components/UI/utils'
import type { DiscordSession, DiscordSessionsFeed } from '../../../api/discord-sessions'
import { SESSION_LENGTH_MS } from 'lib/discordCalendar'

const FEED_URL = '/api/discord-sessions'
const DAY_MS = 24 * 60 * 60 * 1000
const DAYS_IN_WEEK = 7
const CLOCK_TICK_MS = 60 * 1000
const FEED_REFRESH_MS = 5 * 60 * 1000

const fetchFeed = (url: string): Promise<DiscordSessionsFeed> => fetchJson<DiscordSessionsFeed>(url)

// LiveSessions and NextLiveSession, on /learn/friends, import these from here: SESSION_LENGTH_MS, PLACEHOLDER_SESSION,
// PLACEHOLDER_TIME_LABELS, and describePlace. Remove them with those components.
export { SESSION_LENGTH_MS }

export const POSTHOG_DISCORD_INVITE_URL = 'https://discord.gg/QE2gACdXXa'

let clockTimer: ReturnType<typeof setTimeout> | null = null
const clockListeners = new Set<() => void>()

function scheduleNextMinuteTick(): void {
    clockTimer = setTimeout(() => {
        clockListeners.forEach((notify) => notify())
        scheduleNextMinuteTick()
    }, CLOCK_TICK_MS - (Date.now() % CLOCK_TICK_MS))
}

function subscribeToClock(listener: () => void): () => void {
    clockListeners.add(listener)
    if (clockTimer === null) scheduleNextMinuteTick()
    return () => {
        clockListeners.delete(listener)
        if (clockListeners.size > 0 || clockTimer === null) return
        clearTimeout(clockTimer)
        clockTimer = null
    }
}

const readClock = (): number => Math.floor(Date.now() / CLOCK_TICK_MS) * CLOCK_TICK_MS

// The edge serves a cached feed for up to 75 minutes, so starts that ended since are dropped here.
function dropEndedStarts(sessions: DiscordSession[], nowMs: number): DiscordSession[] {
    return sessions
        .flatMap((session) => {
            const startTimes = session.startTimes.filter((startsAt) => Date.parse(startsAt) + SESSION_LENGTH_MS > nowMs)
            if (startTimes.length === 0) return []
            return [{ ...session, startTimes, isLive: session.isLive && Date.parse(startTimes[0]) <= nowMs }]
        })
        .sort((first, second) => Date.parse(first.startTimes[0]) - Date.parse(second.startTimes[0]))
}

export type DiscordSessionsStatus = 'loading' | 'loaded' | 'empty' | 'failed'

export const FALLBACK_COPY = {
    empty: { title: 'Nothing scheduled right now', detail: 'Check back soon, or say hi in the Discord' },
    failed: { title: "Sessions didn't load", detail: "They're all listed in the PostHog Discord" },
}

/** Upcoming Discord sessions, one per event, soonest first, and whether the feed is still loading, empty, or failed. */
export function useDiscordSessions(): { sessions: DiscordSession[]; status: DiscordSessionsStatus } {
    const { data, error } = useSWR<DiscordSessionsFeed>(FEED_URL, fetchFeed, {
        revalidateOnFocus: false,
        refreshInterval: FEED_REFRESH_MS,
    })
    const nowMs = useSyncExternalStore(subscribeToClock, readClock, readClock)
    const sessions = dropEndedStarts(data?.sessions ?? [], nowMs)
    if (sessions.length > 0) return { sessions, status: 'loaded' }
    if (data) return { sessions, status: 'empty' }
    if (error) return { sessions, status: 'failed' }
    return { sessions, status: 'loading' }
}

export const PLACEHOLDER_SESSION: DiscordSession = {
    id: 'placeholder',
    name: 'CoWorking Hangout Sesh',
    isLive: false,
    startTimes: ['2026-12-09T17:00:00.000Z'],
    channelName: 'coworking',
    location: null,
    url: 'https://discord.com/events/1465397904901673123/',
    isRecurring: true,
}

export interface SessionTimeLabels {
    weekday: string
    day: string
    month: string
    time: string
    timeZone: string
    date: string
    dateTime: string
    repeat: string | null
}

// The server render has no reader time zone, so the skeleton prints fixed text instead of formatting a date.
export const PLACEHOLDER_TIME_LABELS: SessionTimeLabels = {
    weekday: 'Wed',
    day: '9',
    month: 'Dec',
    time: '5:00 PM',
    timeZone: 'GMT',
    date: '09 Dec 2026',
    dateTime: 'Wed, Dec 9, 5:00 PM GMT',
    repeat: 'Every Wednesday',
}

const format = (startsAt: Date, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(undefined, options).format(startsAt)

const timeZoneName = (startsAt: Date) =>
    new Intl.DateTimeFormat(undefined, { timeZoneName: 'short' })
        .formatToParts(startsAt)
        .find((part) => part.type === 'timeZoneName')?.value ?? ''

function describeRepeat({ isRecurring, startTimes }: DiscordSession): string | null {
    if (!isRecurring) return null
    const isWeekly = startTimes.every(
        (startsAt, index) =>
            index === 0 ||
            Math.round((Date.parse(startsAt) - Date.parse(startTimes[index - 1])) / DAY_MS) === DAYS_IN_WEEK
    )
    if (!isWeekly) return 'Repeats'
    return `Every ${format(new Date(startTimes[0]), { weekday: 'long' })}`
}

/** The next start of a session in the reader's locale and time zone. Call only in the browser. */
export function labelSessionTime(session: DiscordSession): SessionTimeLabels {
    const startsAt = new Date(session.startTimes[0])
    return {
        weekday: format(startsAt, { weekday: 'short' }),
        day: format(startsAt, { day: 'numeric' }),
        month: format(startsAt, { month: 'short' }),
        time: format(startsAt, { hour: 'numeric', minute: '2-digit' }),
        timeZone: timeZoneName(startsAt),
        date: format(startsAt, { day: '2-digit', month: 'short', year: 'numeric' }),
        dateTime: format(startsAt, {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            timeZoneName: 'short',
        }),
        repeat: describeRepeat(session),
    }
}

export const describePlace = ({ channelName, location }: DiscordSession): string =>
    location ?? (channelName ? `#${channelName}` : 'Discord')
