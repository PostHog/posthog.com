import useSWR from 'swr'
import type { DiscordLiveFeed } from '../../../api/discord-live'

const FEED_URL = '/api/discord-live'
const FETCH_TIMEOUT_MS = 8000
// The edge caches the feed for 30 seconds, so polling faster gets nothing new.
const FEED_REFRESH_MS = 30 * 1000

const fetchFeed = async (url: string): Promise<DiscordLiveFeed> => {
    const response = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) })
    if (!response.ok) throw new Error(`${url} returned ${response.status}`)
    return response.json()
}

export type DiscordLiveStatus = 'loading' | 'loaded' | 'failed'

/** Online and member counts, the coworking voice headcount, and recent convo titles from the Discord bot. */
export function useDiscordLive(): { feed: DiscordLiveFeed | undefined; status: DiscordLiveStatus } {
    const { data, error } = useSWR<DiscordLiveFeed>(FEED_URL, fetchFeed, {
        revalidateOnFocus: false,
        refreshInterval: FEED_REFRESH_MS,
    })
    if (data) return { feed: data, status: 'loaded' }
    if (error) return { feed: undefined, status: 'failed' }
    return { feed: undefined, status: 'loading' }
}
