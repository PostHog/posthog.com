/** The PostHog community server on Discord. The feeds keep only links into it, because Discord text is untrusted. */
export const POSTHOG_DISCORD_SERVER_ID = '1465397904901673123'

/** Fetches JSON for the Discord feeds' SWR hooks. It fails on an error status, or after `timeoutMs`. */
export async function fetchJson<T>(url: string, timeoutMs = 8000): Promise<T> {
    const response = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) })
    if (!response.ok) throw new Error(`${url} returned ${response.status}`)
    return response.json()
}
