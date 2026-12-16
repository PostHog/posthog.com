import type { GatsbyFunctionRequest, GatsbyFunctionResponse } from 'gatsby'

// Lists the custom emojis in the PostHog Slack for the team page emoji picker. Only moderators can read it:
// some emojis show people or internal jokes, so the full list must not be public.

const REQUEST_TIMEOUT_MS = 8000
// Slack rate-limits emoji.list, and the list rarely changes. Each warm function instance keeps it for a while.
const CACHE_MS = 10 * 60 * 1000

type SlackEmojiIndex = Record<string, string>

let cached: { at: number; emojis: SlackEmojiIndex } | null = null

async function isModerator(authorization: string): Promise<boolean> {
    const response = await fetch(`${process.env.GATSBY_SQUEAK_API_HOST}/api/users/me?populate[role][fields][0]=type`, {
        headers: { Authorization: authorization },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
    if (!response.ok) return false
    const user = await response.json()
    return user?.role?.type === 'moderator'
}

async function getSlackEmojis(token: string): Promise<SlackEmojiIndex> {
    if (cached && Date.now() - cached.at < CACHE_MS) return cached.emojis
    const response = await fetch('https://slack.com/api/emoji.list', {
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
    const body = await response.json()
    if (!body?.ok) throw new Error(`Slack emoji.list failed: ${body?.error || response.status}`)
    // Aliases ("alias:name") have no image of their own, so the site can't show them.
    const emojis: SlackEmojiIndex = Object.fromEntries(
        Object.entries(body.emoji as Record<string, unknown>)
            .filter(
                (entry): entry is [string, string] => typeof entry[1] === 'string' && entry[1].startsWith('https://')
            )
            .sort(([a], [b]) => a.localeCompare(b))
    )
    cached = { at: Date.now(), emojis }
    return emojis
}

const handler = async (req: GatsbyFunctionRequest, res: GatsbyFunctionResponse) => {
    res.setHeader('Cache-Control', 'private, no-store')
    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' })
    }

    const authorization = req.headers.authorization
    if (typeof authorization !== 'string' || !authorization.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Sign in as a moderator' })
    }

    try {
        if (!(await isModerator(authorization))) {
            return res.status(403).json({ error: 'Only moderators can list Slack emojis' })
        }
    } catch (error) {
        console.error('Failed to check the user role:', error)
        return res.status(502).json({ error: 'Could not check your role' })
    }

    const token = process.env.SLACK_API_KEY
    if (!token) {
        return res.status(503).json({ error: 'Slack emojis are not set up' })
    }

    try {
        return res.status(200).json(await getSlackEmojis(token))
    } catch (error) {
        console.error('Failed to load Slack emojis:', error)
        return res.status(502).json({ error: 'Could not load Slack emojis' })
    }
}

export default handler
