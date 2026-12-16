import { GatsbyFunctionRequest, GatsbyFunctionResponse } from 'gatsby'
import { POSTHOG_DISCORD_SERVER_ID } from '../lib/discord'

// The Discord bot's public status feed (PostHog/discord-bot, src/publicStatus.ts). It is public and has no auth.
const BOT_URL = process.env.DISCORD_BOT_URL || 'https://discord-bot.prod-us.posthog.dev'
// Short, because the voice headcount is live. The bot caches its Discord calls, so this never adds Discord load.
const EDGE_CACHE = 'public, s-maxage=30, stale-while-revalidate=30'
const FAILURE_CACHE = 'public, s-maxage=30'
const BOT_TIMEOUT_MS = 8000
// Text from Discord is untrusted: a conversation passes only with a link into the PostHog community server.
const POSTHOG_DISCORD_CHANNEL_PATH = new RegExp(`^/channels/${POSTHOG_DISCORD_SERVER_ID}/\\d+(/\\d+)?$`)
const MAX_TEXT_LENGTH = 200

export interface DiscordConvo {
    id: string
    title: string
    channelName: string
    createdAt: string
    url: string
}

export interface DiscordLiveFeed {
    online: number | null
    members: number | null
    voice: { channelName: string | null; count: number }
    convos: DiscordConvo[]
}

const EMPTY_FEED: DiscordLiveFeed = { online: null, members: null, voice: { channelName: null, count: 0 }, convos: [] }

const countOrNull = (value: unknown): number | null =>
    typeof value === 'number' && Number.isFinite(value) && value >= 0 ? Math.floor(value) : null

const shortText = (value: unknown): string | null =>
    typeof value === 'string' && value.trim() && Array.from(value).length <= MAX_TEXT_LENGTH ? value.trim() : null

function toConvo(value: unknown): DiscordConvo[] {
    if (!value || typeof value !== 'object') return []
    const row = value as Record<string, unknown>
    const title = shortText(row.title)
    const channelName = shortText(row.channelName)
    const createdAtMs = Date.parse(String(row.createdAt))
    const url = typeof row.url === 'string' && URL.canParse(row.url) ? new URL(row.url) : null
    const isDiscordLink = url?.origin === 'https://discord.com' && POSTHOG_DISCORD_CHANNEL_PATH.test(url.pathname)
    if (!title || !channelName || Number.isNaN(createdAtMs) || !url || !isDiscordLink) return []
    return [
        {
            id: String(row.id),
            title,
            channelName,
            createdAt: new Date(createdAtMs).toISOString(),
            url: url.toString(),
        },
    ]
}

function toFeed(body: Record<string, unknown>): DiscordLiveFeed {
    const voice = (body.voice ?? {}) as Record<string, unknown>
    const sentConvos = Array.isArray(body.convos) ? body.convos : []
    const convos = sentConvos.flatMap(toConvo)
    if (sentConvos.length > 0 && convos.length === 0) {
        console.error(`discord-live sent ${sentConvos.length} convos and none passed the checks`)
    }
    return {
        online: countOrNull(body.online),
        members: countOrNull(body.members),
        voice: { channelName: shortText(voice.channelName), count: countOrNull(voice.count) ?? 0 },
        convos,
    }
}

/** Live numbers and recent conversation titles from the PostHog Discord, for /community/discord. No member names. */
const handler = async (_req: GatsbyFunctionRequest, res: GatsbyFunctionResponse) => {
    try {
        // A Request object, not a URL string: the dev server's fetch cache (gatsby/devFetchCache.ts) only caches
        // string and URL inputs for 24 hours, and this feed is live. In production it makes no difference.
        const response = await fetch(new Request(`${BOT_URL}/public/discord-live`), {
            signal: AbortSignal.timeout(BOT_TIMEOUT_MS),
        })
        if (!response.ok) throw new Error(`discord-live returned ${response.status}`)
        res.setHeader('Cache-Control', EDGE_CACHE)
        return res.status(200).json(toFeed(await response.json()))
    } catch (error) {
        console.error('Failed to load the Discord live feed:', error)
        res.setHeader('Cache-Control', FAILURE_CACHE)
        return res.status(502).json(EMPTY_FEED)
    }
}

export default handler
