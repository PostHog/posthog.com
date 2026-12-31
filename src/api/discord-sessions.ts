import { GatsbyFunctionRequest, GatsbyFunctionResponse } from 'gatsby'
import { POSTHOG_DISCORD_SERVER_ID } from '../lib/discord'
import { SESSION_LENGTH_MS, toCalendarTimestamp } from '../lib/discordCalendar'

const ENDPOINT_URL = 'https://us.posthog.com/api/environments/2/endpoints/discord_upcoming_sessions/run'
const EDGE_CACHE = 'public, s-maxage=900, stale-while-revalidate=3600'
const FAILURE_CACHE = 'public, s-maxage=60'
const ENDPOINT_TIMEOUT_MS = 8000
const REQUIRED_COLUMNS = ['id', 'name', 'status', 'starts_at', 'channel_name', 'location', 'url', 'is_recurring']
// Event text is untrusted: rows pass only with a link to a PostHog Discord event and text within Discord's own 100 character limits.
const POSTHOG_DISCORD_EVENT_PATH = new RegExp(`^(/events/${POSTHOG_DISCORD_SERVER_ID}/\\d+)(/\\d+)?$`)
const MAX_TEXT_LENGTH = 100
// RFC 5545 3.1: content lines fold at 75 octets.
const MAX_CALENDAR_LINE_OCTETS = 75

export interface DiscordSession {
    id: string
    name: string
    isLive: boolean
    startTimes: string[]
    channelName: string | null
    location: string | null
    url: string
    isRecurring: boolean
}

export interface DiscordSessionsFeed {
    sessions: DiscordSession[]
}

const EMPTY_FEED: DiscordSessionsFeed = { sessions: [] }

const textOrNull = (value: unknown): string | null => (typeof value === 'string' && value.trim() ? value : null)

function groupByEvent(rows: (Omit<DiscordSession, 'startTimes'> & { startsAt: string })[]): DiscordSession[] {
    const sessionsById = new Map<string, DiscordSession>()
    for (const { startsAt, ...row } of rows) {
        const session = sessionsById.get(row.id)
        if (!session) {
            sessionsById.set(row.id, { ...row, startTimes: [startsAt] })
            continue
        }
        session.startTimes.push(startsAt)
        session.isLive = session.isLive || row.isLive
    }
    return Array.from(sessionsById.values())
}

function toPostHogDiscordEventUrl(value: unknown): string | null {
    if (typeof value !== 'string' || !URL.canParse(value)) return null
    const url = new URL(value)
    const eventPath = url.pathname.match(POSTHOG_DISCORD_EVENT_PATH)?.[1]
    if (url.origin !== 'https://discord.com' || !eventPath) return null
    return `${url.origin}${eventPath}`
}

const toFeed = ({ columns = [], results = [] }: { columns?: string[]; results?: unknown[][] }): DiscordSessionsFeed => {
    const missingColumns = REQUIRED_COLUMNS.filter((column) => !columns.includes(column))
    if (missingColumns.length > 0) {
        throw new Error(`discord_upcoming_sessions is missing columns: ${missingColumns.join(', ')}`)
    }
    const read = (row: unknown[], column: string) => row[columns.indexOf(column)]
    const rows = results
        .flatMap((row) => {
            const url = toPostHogDiscordEventUrl(read(row, 'url'))
            const startsAtMs = Date.parse(String(read(row, 'starts_at')))
            const name = textOrNull(read(row, 'name'))
            const channelName = textOrNull(read(row, 'channel_name'))
            const location = textOrNull(read(row, 'location'))
            const hasOverlongText = [name, channelName, location].some(
                (text) => Array.from(text ?? '').length > MAX_TEXT_LENGTH
            )
            if (!url || Number.isNaN(startsAtMs) || !name || hasOverlongText) return []
            return [
                {
                    id: String(read(row, 'id')),
                    name,
                    isLive: read(row, 'status') === 'active',
                    startsAt: new Date(startsAtMs).toISOString(),
                    channelName,
                    location,
                    url,
                    isRecurring: Boolean(read(row, 'is_recurring')),
                },
            ]
        })
        .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))
    if (results.length > 0 && rows.length === 0) {
        throw new Error(`discord_upcoming_sessions returned ${results.length} rows and none passed the checks`)
    }
    return { sessions: groupByEvent(rows) }
}

const escapeCalendarText = (text: string): string =>
    text.replace(/[\\;,]/g, (character) => `\\${character}`).replace(/\r\n|\r|\n/g, '\\n')

function foldCalendarLine(line: string): string {
    const encoder = new TextEncoder()
    const segments: string[] = []
    let segment = ''
    for (const character of line) {
        const segmentLimit = segments.length === 0 ? MAX_CALENDAR_LINE_OCTETS : MAX_CALENDAR_LINE_OCTETS - 1
        if (encoder.encode(segment + character).length > segmentLimit) {
            segments.push(segment)
            segment = ''
        }
        segment += character
    }
    return [...segments, segment].join('\r\n ')
}

function toICalendar({ sessions }: DiscordSessionsFeed, nowMs: number): string {
    const events = sessions.flatMap(({ id, name, url, channelName, location, startTimes }) =>
        startTimes.map((startsAt) => {
            const startsAtMs = Date.parse(startsAt)
            return [
                'BEGIN:VEVENT',
                `UID:discord-${id}-${toCalendarTimestamp(startsAtMs)}@posthog.com`,
                `DTSTAMP:${toCalendarTimestamp(nowMs)}`,
                `DTSTART:${toCalendarTimestamp(startsAtMs)}`,
                `DTEND:${toCalendarTimestamp(startsAtMs + SESSION_LENGTH_MS)}`,
                `SUMMARY:${escapeCalendarText(name)}`,
                `LOCATION:${escapeCalendarText(location ?? (channelName ? `#${channelName} on Discord` : 'Discord'))}`,
                `URL:${url}`,
                `DESCRIPTION:${escapeCalendarText(url)}`,
                'END:VEVENT',
            ]
        })
    )
    const lines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//PostHog//Discord sessions//EN',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        'X-WR-CALNAME:PostHog Discord',
        ...events.flat(),
        'END:VCALENDAR',
    ]
    return lines.map(foldCalendarLine).join('\r\n') + '\r\n'
}

function sendFeed(req: GatsbyFunctionRequest, res: GatsbyFunctionResponse, status: number, feed: DiscordSessionsFeed) {
    if (req.query.format !== 'ics') return res.status(status).json(feed)
    res.setHeader('Content-Type', 'text/calendar; charset=utf-8')
    res.setHeader('Content-Disposition', 'inline; filename="posthog-discord.ics"')
    return res.status(status).send(toICalendar(feed, Date.now()))
}

const handler = async (req: GatsbyFunctionRequest, res: GatsbyFunctionResponse) => {
    const apiKey = process.env.POSTHOG_APP_API_KEY
    if (!apiKey) {
        res.setHeader('Cache-Control', FAILURE_CACHE)
        return sendFeed(req, res, 503, EMPTY_FEED)
    }

    try {
        const response = await fetch(ENDPOINT_URL, {
            method: 'POST',
            headers: { Authorization: `Bearer ${apiKey}` },
            signal: AbortSignal.timeout(ENDPOINT_TIMEOUT_MS),
        })
        if (!response.ok) {
            throw new Error(`discord_upcoming_sessions returned ${response.status}`)
        }
        res.setHeader('Cache-Control', EDGE_CACHE)
        return sendFeed(req, res, 200, toFeed(await response.json()))
    } catch (error) {
        console.error('Failed to load Discord sessions:', error)
        res.setHeader('Cache-Control', FAILURE_CACHE)
        return sendFeed(req, res, 502, EMPTY_FEED)
    }
}

export default handler
