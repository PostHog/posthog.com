import { SQUEAK_HOST } from 'lib/strapi'
import { isSafeInternalPath } from 'lib/internalPath'
import { saveReturnPath, takeReturnPath } from 'lib/posthogOAuth'

export const DISCORD_CONNECT_PATH = '/connect/discord'
const RETURN_PATH_KEY = 'discord_link_return_path'
const NONCE_KEY = 'discord_link_nonce'
const DISCORD_ORIGIN = 'https://discord.com'
const START_TIMEOUT_MS = 15000
const GENERIC_LINK_ERROR = 'Could not connect Discord. Please try again.'
const STORAGE_LINK_ERROR =
    'Could not connect Discord. Allow site data for posthog.com and connect from one browser tab.'

export type DiscordLinkPhase = 'idle' | 'linking' | 'linked' | 'error'
export type DiscordLinkStatus = { phase: DiscordLinkPhase; message?: string }
export type LinkDiscordWithCode = (args: {
    code: string
    state: string
    nonce: string
}) => Promise<{ ok: true } | { error: string }>

const isSafeReturnPath = (path: string | null): path is string =>
    isSafeInternalPath(path) && !path.startsWith(DISCORD_CONNECT_PATH)

const readErrorMessage = async (response: Response): Promise<string | null> => {
    try {
        const body = await response.json()
        return body?.error?.message || null
    } catch {
        return null
    }
}

const isStoredNonce = (nonce: string): boolean => {
    try {
        return sessionStorage.getItem(NONCE_KEY) === nonce
    } catch {
        return false
    }
}

const createLinkNonce = (): string => {
    const bytes = crypto.getRandomValues(new Uint8Array(32))
    return btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(''))
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '')
}

export const startDiscordLink = async (jwt: string | null): Promise<{ error: string } | void> => {
    if (!jwt) return { error: 'Sign in to connect Discord.' }
    const nonce = createLinkNonce()
    let response: Response
    try {
        response = await fetch(`${SQUEAK_HOST}/api/auth/discord/start`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${jwt}` },
            body: JSON.stringify({ nonce }),
            signal: AbortSignal.timeout(START_TIMEOUT_MS),
        })
    } catch {
        return { error: GENERIC_LINK_ERROR }
    }
    if (!response.ok) return { error: (await readErrorMessage(response)) || GENERIC_LINK_ERROR }
    const startResponse = await response.json().catch(() => null)
    if (!isDiscordUrl(startResponse?.url)) return { error: GENERIC_LINK_ERROR }
    const url: string = startResponse.url
    const { pathname, search, hash } = window.location
    const currentPath = `${pathname}${search}${hash}`
    if (isSafeReturnPath(currentPath)) saveReturnPath(RETURN_PATH_KEY, currentPath)
    saveReturnPath(NONCE_KEY, nonce)
    if (!isStoredNonce(nonce)) return { error: STORAGE_LINK_ERROR }
    window.location.assign(url)
}

const isDiscordUrl = (url: unknown): boolean => {
    if (typeof url !== 'string') return false
    try {
        return new URL(url).origin === DISCORD_ORIGIN
    } catch {
        return false
    }
}

export const consumeDiscordLinkReturnPath = (): string | null => {
    const path = takeReturnPath(RETURN_PATH_KEY)
    return isSafeReturnPath(path) ? path : null
}

const IDLE_STATUS: DiscordLinkStatus = { phase: 'idle' }
let currentStatus: DiscordLinkStatus = IDLE_STATUS
// Subscribers change every render; this flag runs the callback once per page load so a spent code is never sent twice.
let hasReadCallbackFromUrl = false
const statusListeners = new Set<() => void>()

const publishStatus = (status: DiscordLinkStatus) => {
    currentStatus = status
    statusListeners.forEach((notify) => notify())
}

const readCallbackFromUrl = (): { code: string | null; state: string | null; error: string | null } | null => {
    const params = new URLSearchParams(window.location.search)
    const code = params.get('code')
    const state = params.get('state')
    const error = params.get('error')
    if (!code && !state && !error) return null
    window.history.replaceState(window.history.state, '', window.location.pathname)
    return { code, state, error }
}

const completeDiscordLink = async (linkDiscordWithCode: LinkDiscordWithCode) => {
    const callback = readCallbackFromUrl()
    if (!callback) return
    const nonce = takeReturnPath(NONCE_KEY)
    if (callback.error) {
        takeReturnPath(RETURN_PATH_KEY)
        publishStatus({ phase: 'error', message: 'Discord connection was cancelled.' })
        return
    }
    if (!callback.code || !callback.state) {
        publishStatus({ phase: 'error', message: GENERIC_LINK_ERROR })
        return
    }
    if (!nonce) {
        takeReturnPath(RETURN_PATH_KEY)
        publishStatus({ phase: 'error', message: STORAGE_LINK_ERROR })
        return
    }
    publishStatus({ phase: 'linking' })
    const result = await linkDiscordWithCode({ code: callback.code, state: callback.state, nonce })
    if ('error' in result) {
        takeReturnPath(RETURN_PATH_KEY)
        publishStatus({ phase: 'error', message: result.error })
        return
    }
    publishStatus({ phase: 'linked' })
}

export const subscribeDiscordLinkCallback = (
    onChange: () => void,
    linkDiscordWithCode: LinkDiscordWithCode
): (() => void) => {
    statusListeners.add(onChange)
    if (!hasReadCallbackFromUrl) {
        hasReadCallbackFromUrl = true
        completeDiscordLink(linkDiscordWithCode)
    }
    return () => statusListeners.delete(onChange)
}

export const readDiscordLinkStatus = (): DiscordLinkStatus => currentStatus
export const readServerDiscordLinkStatus = (): DiscordLinkStatus => IDLE_STATUS
