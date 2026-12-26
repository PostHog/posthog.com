import { useEffect, useRef } from 'react'

interface TwigIdentity {
    has_opted_out_capturing?: () => boolean
    get_distinct_id?: () => string
    get_session_id?: () => string
}

/** Require the site's recorded cookie consent as well as the SDK's opt-out check. */
export function twigLearnUrl(
    posthog: TwigIdentity | undefined,
    twigUrl: string,
    learnSource = 'product-analytics'
): string {
    try {
        const consent = window.localStorage.getItem('cookie_consent')
        // The current toast records acknowledgement; the older banner records explicit acceptance.
        if (consent !== 'yes' && consent !== 'acknowledged') return twigUrl
    } catch {
        // Missing or blocked storage cannot confirm consent.
        return twigUrl
    }
    if (posthog?.has_opted_out_capturing?.() !== false) return twigUrl
    const distinctId = posthog.get_distinct_id?.()
    if (!distinctId) return twigUrl

    const params = new URLSearchParams({ learn_source: learnSource, distinct_id: distinctId })
    const sessionId = posthog.get_session_id?.()
    if (sessionId) params.set('session_id', sessionId)
    return `${twigUrl}#${params.toString()}`
}

/** Open Twig with the visitor's IDs when consent allows it. Otherwise the plain link opens as usual. */
export function handOffToTwig(
    event: { preventDefault: () => void },
    posthog: (TwigIdentity & { createPersonProfile?: () => void }) | undefined,
    twigUrl: string,
    learnSource: string
): void {
    const destination = twigLearnUrl(posthog, twigUrl, learnSource)
    if (destination === twigUrl) return
    // The website project needs a profile to join this anonymous visitor across domains.
    posthog?.createPersonProfile?.()
    // Keep the copyable link free of this visitor's ID.
    event.preventDefault()
    window.open(destination, '_blank', 'noopener,noreferrer')
}

interface ReaderWindow {
    key: string
    zIndex: number
    minimized: boolean
}

/**
 * Where a Learn link goes: the path for a page on this site, else the host, path, and query. Never the fragment,
 * which can hold the Twig handoff IDs, and never a profile's ID.
 */
export function learnLinkDestination(href: string, origin: string): string {
    const url = new URL(href, origin)
    if (url.protocol === 'mailto:') return 'mailto'
    const path = url.pathname.replace(/^\/community\/profiles\/[^/]+/, '/community/profiles/:id')
    return url.origin === origin ? path : `${url.host}${path}${url.search}`
}

/**
 * The URL a Learn share button copies. `utm_source=learn_share` lets the website project count the visits that shared
 * links bring, and `utm_content` names what was shared. It never holds the sharer's ID.
 */
export function learnShareUrl(path: string, origin: string, content: string): string {
    const url = new URL(path, origin)
    url.searchParams.set('utm_source', 'learn_share')
    url.searchParams.set('utm_medium', 'share')
    url.searchParams.set('utm_content', content)
    return url.toString()
}

interface LinkClick {
    target: EventTarget | null
    currentTarget: { contains: (node: Node | null) => boolean }
}

/**
 * Use it as the `onClickCapture` of a Learn surface. A click on a link inside the surface sends `learn_link_clicked`
 * with the `data-learn-area` of the nearest block (else `area`) and the link's destination.
 */
export function captureLearnLinkClick(event: LinkClick, area: string): void {
    const link = (event.target as Element | null)?.closest?.('a[href]')
    if (!link || !event.currentTarget.contains(link)) return
    window.posthog?.capture('learn_link_clicked', {
        area: link.closest('[data-learn-area]')?.getAttribute('data-learn-area') ?? area,
        destination: learnLinkDestination(link.getAttribute('href') ?? '', window.location.origin),
    })
}

/**
 * Send `learn_search_used` one second after the reader stops typing in a Learn search. It sends the query's length and
 * the number of results, never the text: a reader can type or paste anything. The same query is sent once.
 */
export function useLearnSearchTracking(surface: string, query: string, results: number): void {
    const sent = useRef('')
    useEffect(() => {
        const q = query.trim().toLowerCase()
        if (!q || q === sent.current) return
        const timer = window.setTimeout(() => {
            sent.current = q
            window.posthog?.capture('learn_search_used', { surface, query_length: q.length, results })
        }, 1000)
        return () => window.clearTimeout(timer)
    }, [surface, query, results])
}

/** A covered or minimized reader should not accrue chapter time. */
export function isReaderWindowActive(windows: ReaderWindow[], readerKey: string | undefined): boolean {
    const reader = windows.find((window) => window.key === readerKey)
    return (
        !!reader && !reader.minimized && windows.every((window) => window.minimized || window.zIndex <= reader.zIndex)
    )
}
