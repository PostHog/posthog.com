import { GatsbyFunctionRequest, GatsbyFunctionResponse } from 'gatsby'

const ENDPOINT_URL = 'https://us.posthog.com/api/environments/2/endpoints/discord_upcoming_sessions/run'
const EDGE_CACHE = 'public, s-maxage=900, stale-while-revalidate=3600'
const FAILURE_CACHE = 'public, s-maxage=60'
const ENDPOINT_TIMEOUT_MS = 8000
const REQUIRED_COLUMNS = ['id', 'name', 'status', 'starts_at', 'channel_name', 'location', 'url', 'is_recurring']
// Event text is untrusted: rows pass only with a link to a PostHog Discord event and text within Discord's own 100 character limits.
const POSTHOG_DISCORD_EVENT_PATH = /^(\/events\/1465397904901673123\/\d+)(\/\d+)?$/
const MAX_TEXT_LENGTH = 100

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

const handler = async (_req: GatsbyFunctionRequest, res: GatsbyFunctionResponse) => {
    const apiKey = process.env.POSTHOG_APP_API_KEY
    if (!apiKey) {
        res.setHeader('Cache-Control', FAILURE_CACHE)
        return res.status(503).json(EMPTY_FEED)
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
        return res.status(200).json(toFeed(await response.json()))
    } catch (error) {
        console.error('Failed to load Discord sessions:', error)
        res.setHeader('Cache-Control', FAILURE_CACHE)
        return res.status(502).json(EMPTY_FEED)
    }
}

export default handler
