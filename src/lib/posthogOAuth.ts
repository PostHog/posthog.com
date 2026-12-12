import { SQUEAK_HOST } from 'lib/strapi'
import {
    consumeReturnPathFromStorage,
    executePostHogOAuthStart,
    peekReturnPathFromStorage,
    type PostHogCaptureLike,
} from 'lib/strapiAuth'

export const saveReturnPath = (storageKey: string, path: string): void => {
    try {
        sessionStorage.setItem(storageKey, path)
    } catch {
        return
    }
}

export const takeReturnPath = (storageKey: string): string | null => {
    try {
        const path = sessionStorage.getItem(storageKey)
        sessionStorage.removeItem(storageKey)
        return path
    } catch {
        return null
    }
}

export interface StartPostHogOAuthOptions {
    intent?: 'link'
    onUnavailable?: (message: string) => void
    posthog?: PostHogCaptureLike
    timeoutMs?: number
}

export const startPostHogOAuth = async ({
    intent,
    onUnavailable,
    posthog,
    timeoutMs,
}: StartPostHogOAuthOptions = {}): Promise<{ ok: true } | { ok: false; error: string }> => {
    const currentPath =
        typeof window !== 'undefined' ? `${window.location.pathname}${window.location.search}${window.location.hash}` : ''
    let sessionStore: Storage | null = null
    let localStore: Storage | null = null

    if (typeof window !== 'undefined') {
        try {
            sessionStore = window.sessionStorage
        } catch {
            sessionStore = null
        }
        try {
            localStore = window.localStorage
        } catch {
            localStore = null
        }
    }

    return executePostHogOAuthStart({
        host: SQUEAK_HOST,
        intent,
        currentPath,
        sessionStorage: sessionStore,
        localStorage: localStore,
        navigateTo: (url) => {
            window.location.href = url
        },
        onUnavailable,
        posthog,
        timeoutMs,
    })
}

export const peekPostHogOAuthReturnPath = (): string | null => {
    if (typeof window === 'undefined') return null
    try {
        return peekReturnPathFromStorage(window.sessionStorage)
    } catch {
        return null
    }
}

export const consumePostHogOAuthReturnPath = (): string | null => {
    if (typeof window === 'undefined') return null
    try {
        return consumeReturnPathFromStorage(window.sessionStorage)
    } catch {
        return null
    }
}
