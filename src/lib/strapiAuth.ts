import { isSafeInternalPath } from './internalPath'

export const STRAPI_UNAVAILABLE_MESSAGE = "We couldn't sign you in right now. Please try again in a few minutes."
export const STRAPI_LINK_UNAVAILABLE_MESSAGE =
    "We couldn't connect your PostHog account right now. Please try again in a few minutes."

export const STRAPI_HEALTH_TIMEOUT_MS = 4000
export const STRAPI_AUTH_TIMEOUT_MS = 15000

const POSTHOG_OAUTH_REDIRECT_PATH = '/connect/posthog/redirect'
const RETURN_PATH_KEY = 'posthog_oauth_return_path'
const OAUTH_INTENT_KEY = 'posthog_oauth_intent'

export interface StorageLike {
    getItem: (key: string) => string | null
    setItem: (key: string, value: string) => void
    removeItem: (key: string) => void
}

export interface PostHogCaptureLike {
    capture: (event: string, properties?: Record<string, unknown>) => void
}

export interface StrapiAvailabilityResult {
    available: boolean
    status?: number
    reason: 'ok' | 'missing_host' | 'http_error' | 'timeout' | 'network_error'
}

export interface ParsedStrapiResponse<T = any> {
    ok: boolean
    status: number
    data: T | null
    isJson: boolean
    error?: string
}

export const isSafeReturnPath = (path: unknown): path is string => {
    if (!isSafeInternalPath(path)) return false
    const pathname = new URL(path, 'https://posthog.com').pathname.replace(/\/+$/, '') || '/'
    return pathname !== POSTHOG_OAUTH_REDIRECT_PATH && !pathname.startsWith(`${POSTHOG_OAUTH_REDIRECT_PATH}/`)
}

export function saveReturnPathToStorage(storage: StorageLike | null | undefined, path: unknown): void {
    if (!storage || !isSafeReturnPath(path)) return
    try {
        storage.setItem(RETURN_PATH_KEY, path)
    } catch {
        return
    }
}

export function peekReturnPathFromStorage(storage: StorageLike | null | undefined): string | null {
    if (!storage) return null
    try {
        const path = storage.getItem(RETURN_PATH_KEY)
        return isSafeReturnPath(path) ? path : null
    } catch {
        return null
    }
}

export function consumeReturnPathFromStorage(storage: StorageLike | null | undefined): string | null {
    if (!storage) return null
    try {
        const path = storage.getItem(RETURN_PATH_KEY)
        storage.removeItem(RETURN_PATH_KEY)
        return isSafeReturnPath(path) ? path : null
    } catch {
        return null
    }
}

export function isAbortError(error: unknown): boolean {
    if (error instanceof DOMException && error.name === 'AbortError') {
        return true
    }
    return (
        typeof error === 'object' &&
        error !== null &&
        'name' in error &&
        (error as { name?: unknown }).name === 'AbortError'
    )
}

export function getErrorStatus(error: unknown): number | undefined {
    if (typeof error === 'object' && error !== null && 'status' in error) {
        const status = (error as { status?: unknown }).status
        if (typeof status === 'number') {
            return status
        }
    }
    return undefined
}

export function looksLikeServerErrorText(message: unknown): boolean {
    if (typeof message !== 'string') return false
    const trimmed = message.trim()
    if (!trimmed) return false
    return (
        /<!doctype\b|<html\b|<head\b|<body\b|<title\b|<pre\b/i.test(trimmed) ||
        /\bUnexpected token\b|not valid JSON|JSON\.parse\b/i.test(trimmed) ||
        /^(Failed to fetch|NetworkError\b|Load failed\b)/i.test(trimmed) ||
        /\b50[0234]\b.*\b(Internal Server Error|Bad Gateway|Service Unavailable|Gateway Time-out|Gateway Timeout)\b/i.test(
            trimmed
        )
    )
}

async function withTimeoutSignal<T>(
    timeoutMs: number,
    externalSignal: AbortSignal | null | undefined,
    run: (signal: AbortSignal) => Promise<T>
): Promise<T> {
    const controller = new AbortController()
    const onExternalAbort = () => controller.abort()

    if (externalSignal) {
        if (externalSignal.aborted) {
            controller.abort()
        } else {
            externalSignal.addEventListener('abort', onExternalAbort, { once: true })
        }
    }

    const timeout = setTimeout(() => controller.abort(), timeoutMs)
    try {
        return await run(controller.signal)
    } finally {
        clearTimeout(timeout)
        externalSignal?.removeEventListener('abort', onExternalAbort)
    }
}

export async function fetchWithTimeout(
    url: string,
    options: RequestInit = {},
    timeoutMs: number = STRAPI_AUTH_TIMEOUT_MS,
    fetchImpl: typeof fetch = fetch
): Promise<Response> {
    return withTimeoutSignal(timeoutMs, options.signal, (signal) =>
        fetchImpl(url, {
            ...options,
            signal,
        })
    )
}

async function readTextWithAbort(res: Response, signal?: AbortSignal): Promise<string> {
    if (!signal) {
        return res.text()
    }
    if (signal.aborted) {
        throw new DOMException('The operation was aborted.', 'AbortError')
    }

    let onAbort: (() => void) | undefined
    try {
        const abortPromise = new Promise<never>((_resolve, reject) => {
            onAbort = () => reject(new DOMException('The operation was aborted.', 'AbortError'))
            signal.addEventListener('abort', onAbort, { once: true })
        })
        return await Promise.race([res.text(), abortPromise])
    } finally {
        if (onAbort) {
            signal.removeEventListener('abort', onAbort)
        }
    }
}

export async function parseStrapiJsonResponse<T = any>(
    res: Response,
    signal?: AbortSignal
): Promise<ParsedStrapiResponse<T>> {
    let rawText = ''
    try {
        rawText = await readTextWithAbort(res, signal)
    } catch (error) {
        if (signal?.aborted || isAbortError(error)) {
            const msg = error instanceof Error && error.message ? error.message : 'The operation was aborted.'
            const abortErr = new DOMException(msg, 'AbortError')
            if (typeof res.status === 'number') {
                Object.defineProperty(abortErr, 'status', {
                    value: res.status,
                    enumerable: true,
                    configurable: true,
                })
            }
            throw abortErr
        }
        return {
            ok: false,
            status: res.status,
            data: null,
            isJson: false,
        }
    }

    const trimmed = rawText.trim()
    if (!trimmed) {
        return {
            ok: res.ok && res.status === 204,
            status: res.status,
            data: null,
            isJson: false,
        }
    }

    try {
        const data = JSON.parse(trimmed) as T & { error?: { message?: string }; message?: string }
        const message =
            typeof data?.error?.message === 'string'
                ? data.error.message
                : typeof data?.message === 'string'
                ? data.message
                : undefined
        return {
            ok: res.ok,
            status: res.status,
            data,
            isJson: true,
            error: message,
        }
    } catch {
        return {
            ok: false,
            status: res.status,
            data: null,
            isJson: false,
            error: looksLikeServerErrorText(trimmed) ? undefined : trimmed.slice(0, 200),
        }
    }
}

export async function fetchAndParseStrapiJson<T = any>(
    url: string,
    options: RequestInit = {},
    timeoutMs: number = STRAPI_AUTH_TIMEOUT_MS,
    fetchImpl: typeof fetch = fetch
): Promise<ParsedStrapiResponse<T>> {
    return withTimeoutSignal(timeoutMs, options.signal, async (signal) => {
        const res = await fetchImpl(url, {
            ...options,
            signal,
        })
        return parseStrapiJsonResponse<T>(res, signal)
    })
}

export function isTransientMeFailure({
    status,
    isJson,
    timedOut = false,
    networkError = false,
}: {
    status?: number
    isJson?: boolean
    timedOut?: boolean
    networkError?: boolean
}): boolean {
    if (status === 401 || status === 403) {
        return false
    }
    if (timedOut || networkError) {
        return true
    }
    if (isJson === false) {
        return true
    }
    if (typeof status === 'number') {
        return status >= 500 || status === 408 || status === 429
    }
    return false
}

export function classifyMeCatchError(error: unknown): {
    status?: number
    timedOut: boolean
    transientFailure: boolean
} {
    const status = getErrorStatus(error)
    const timedOut = isAbortError(error)
    const transientFailure = isTransientMeFailure({
        status,
        timedOut,
        networkError: !timedOut,
    })
    return { status, timedOut, transientFailure }
}

export function normalizeStrapiAuthError({
    status,
    error,
    isJson,
    timedOut = false,
    networkError = false,
    fallbackMessage = STRAPI_UNAVAILABLE_MESSAGE,
}: {
    status?: number
    error?: string
    isJson?: boolean
    timedOut?: boolean
    networkError?: boolean
    fallbackMessage?: string
}): { message: string; isStrapiUnavailable: boolean } {
    if (
        timedOut ||
        networkError ||
        isJson === false ||
        (typeof status === 'number' && status >= 500) ||
        looksLikeServerErrorText(error)
    ) {
        return {
            message: fallbackMessage,
            isStrapiUnavailable: true,
        }
    }

    return {
        message: error || fallbackMessage,
        isStrapiUnavailable: false,
    }
}

export function normalizeOAuthCallbackError(
    oauthError: string,
    oauthErrorDescription?: string | null
): { message: string; isStrapiUnavailable: boolean } {
    const cleanDescription =
        oauthErrorDescription && !looksLikeServerErrorText(oauthErrorDescription) ? oauthErrorDescription.trim() : null

    if (oauthError === 'access_denied') {
        return {
            message: cleanDescription || 'PostHog sign-in was cancelled or did not complete.',
            isStrapiUnavailable: false,
        }
    }

    if (
        oauthError === 'server_error' ||
        oauthError === 'temporarily_unavailable' ||
        oauthError === 'strapi_unavailable' ||
        oauthError === 'strapi_error' ||
        looksLikeServerErrorText(oauthErrorDescription)
    ) {
        return {
            message: STRAPI_UNAVAILABLE_MESSAGE,
            isStrapiUnavailable: true,
        }
    }

    return {
        message: cleanDescription || 'PostHog sign-in was cancelled or did not complete.',
        isStrapiUnavailable: false,
    }
}

export async function checkStrapiAvailability(
    host: string | undefined,
    options: {
        fetchImpl?: typeof fetch
        timeoutMs?: number
        signal?: AbortSignal
    } = {}
): Promise<StrapiAvailabilityResult> {
    const normalizedHost = typeof host === 'string' ? host.trim().replace(/\/+$/, '') : ''
    if (!normalizedHost) {
        return { available: false, reason: 'missing_host' }
    }

    const fetchImpl = options.fetchImpl ?? fetch
    const timeoutMs = options.timeoutMs ?? STRAPI_HEALTH_TIMEOUT_MS

    try {
        const res = await fetchWithTimeout(
            `${normalizedHost}/_health`,
            {
                method: 'GET',
                cache: 'no-store',
                credentials: 'omit',
                signal: options.signal,
            },
            timeoutMs,
            fetchImpl
        )

        if (!res.ok) {
            return {
                available: false,
                status: res.status,
                reason: 'http_error',
            }
        }

        return {
            available: true,
            status: res.status,
            reason: 'ok',
        }
    } catch (error) {
        if (isAbortError(error)) {
            return { available: false, reason: 'timeout' }
        }
        return { available: false, reason: 'network_error' }
    }
}

export async function executePostHogOAuthStart({
    host,
    intent,
    currentPath,
    sessionStorage,
    localStorage,
    navigateTo,
    onUnavailable,
    posthog,
    checkAvailability,
    timeoutMs,
}: {
    host: string | undefined
    intent?: 'link'
    currentPath: string
    sessionStorage: StorageLike | null | undefined
    localStorage: StorageLike | null | undefined
    navigateTo: (url: string) => void
    onUnavailable?: (message: string) => void
    posthog?: PostHogCaptureLike
    checkAvailability?: () => Promise<StrapiAvailabilityResult>
    timeoutMs?: number
}): Promise<
    | { ok: true }
    | {
          ok: false
          error: string
          reason: StrapiAvailabilityResult['reason'] | 'storage_error'
          status?: number
      }
> {
    saveReturnPathToStorage(sessionStorage, currentPath)

    const availability = checkAvailability
        ? await checkAvailability()
        : await checkStrapiAvailability(host, { timeoutMs })

    if (!availability.available || !host) {
        const message = intent === 'link' ? STRAPI_LINK_UNAVAILABLE_MESSAGE : STRAPI_UNAVAILABLE_MESSAGE
        posthog?.capture('squeak error', {
            source: 'posthogOAuth.start',
            provider: 'posthog',
            intent: intent || 'login',
            fallback: true,
            strapi_unavailable: true,
            reason: availability.reason,
            status: availability.status,
            error: message,
        })
        onUnavailable?.(message)
        return {
            ok: false,
            error: message,
            reason: availability.reason,
            status: availability.status,
        }
    }

    if (intent) {
        let intentSaved = false
        if (localStorage) {
            try {
                localStorage.setItem(OAUTH_INTENT_KEY, intent)
                intentSaved = true
            } catch {
                intentSaved = false
            }
        }
        if (!intentSaved) {
            posthog?.capture('squeak error', {
                source: 'posthogOAuth.start',
                provider: 'posthog',
                intent,
                fallback: true,
                strapi_unavailable: false,
                reason: 'storage_error',
                error: STRAPI_LINK_UNAVAILABLE_MESSAGE,
            })
            onUnavailable?.(STRAPI_LINK_UNAVAILABLE_MESSAGE)
            return {
                ok: false,
                error: STRAPI_LINK_UNAVAILABLE_MESSAGE,
                reason: 'storage_error',
            }
        }
    }

    const normalizedHost = host.trim().replace(/\/+$/, '')
    navigateTo(`${normalizedHost}/api/connect/posthog`)
    return { ok: true }
}
