import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { registerHooks } from 'node:module'
import test from 'node:test'
import { isSafeInternalPath } from './internalPath.ts'

// Production files in src/ use extensionless imports per tsconfig.json; resolve
// relative TS modules when Node runs strapiAuth.test.ts directly.
registerHooks({
    resolve(specifier, context, nextResolve) {
        if ((specifier.startsWith('./') || specifier.startsWith('../')) && !/\.[a-z]+$/i.test(specifier)) {
            const candidate = new URL(`${specifier}.ts`, context.parentURL)
            if (existsSync(candidate)) {
                return { url: candidate.href, shortCircuit: true }
            }
        }
        return nextResolve(specifier, context)
    },
})

const strapiAuth = await import('./strapiAuth.ts')
const {
    STRAPI_LINK_UNAVAILABLE_MESSAGE,
    STRAPI_UNAVAILABLE_MESSAGE,
    checkStrapiAvailability,
    classifyMeCatchError,
    consumeReturnPathFromStorage,
    executePostHogOAuthStart,
    fetchAndParseStrapiJson,
    fetchWithTimeout,
    getErrorStatus,
    isSafeReturnPath,
    isTransientMeFailure,
    normalizeOAuthCallbackError,
    normalizeStrapiAuthError,
    parseStrapiJsonResponse,
    peekReturnPathFromStorage,
    saveReturnPathToStorage,
} = strapiAuth

function memoryStorage(initial: Record<string, string> = {}) {
    const store = new Map<string, string>(Object.entries(initial))
    return {
        getItem: (key: string) => (store.has(key) ? store.get(key)! : null),
        setItem: (key: string, value: string) => {
            store.set(key, value)
        },
        removeItem: (key: string) => {
            store.delete(key)
        },
    }
}

test('isSafeReturnPath reuses shared internalPath guard and excludes OAuth redirect loop targets', () => {
    assert.equal('isSafeInternalPath' in strapiAuth, false)
    assert.equal(isSafeInternalPath('/docs/feature-flags?tab=cloud#faq'), true)
    assert.equal(isSafeReturnPath('/'), true)
    assert.equal(isSafeReturnPath('/docs/feature-flags?tab=cloud#faq'), true)
    assert.equal(isSafeReturnPath('/connect/posthog/redirect-help'), true)
    assert.equal(isSafeReturnPath('//example.com'), false)
    assert.equal(isSafeReturnPath('/\\example.com'), false)
    assert.equal(isSafeReturnPath('https://better-animal-d658c56969.strapiapp.com'), false)
    assert.equal(isSafeReturnPath('javascript:alert(1)'), false)
    assert.equal(isSafeReturnPath('/connect/posthog/redirect'), false)
    assert.equal(isSafeReturnPath('/connect/posthog/redirect/'), false)
    assert.equal(isSafeReturnPath('/connect/posthog/redirect?error=server_error'), false)
    assert.equal(isSafeReturnPath('/docs/../connect/posthog/redirect'), false)
})

test('checkStrapiAvailability probes /_health and distinguishes healthy, 5xx, timeout, and network failures', async () => {
    const requestedUrls: string[] = []

    const missing = await checkStrapiAvailability(undefined)
    assert.deepEqual(missing, { available: false, reason: 'missing_host' })

    const ok = await checkStrapiAvailability('https://strapi.example///', {
        fetchImpl: async (url) => {
            requestedUrls.push(String(url))
            return new Response(null, { status: 204 })
        },
    })
    assert.deepEqual(requestedUrls, ['https://strapi.example/_health'])
    assert.deepEqual(ok, { available: true, status: 204, reason: 'ok' })

    const down502 = await checkStrapiAvailability('https://strapi.example', {
        fetchImpl: async () => new Response('<html>502 Bad Gateway</html>', { status: 502 }),
    })
    assert.deepEqual(down502, { available: false, status: 502, reason: 'http_error' })

    const netErr = await checkStrapiAvailability('https://strapi.example', {
        fetchImpl: async () => {
            throw new TypeError('Failed to fetch')
        },
    })
    assert.deepEqual(netErr, { available: false, reason: 'network_error' })

    const timedOut = await checkStrapiAvailability('https://strapi.example', {
        timeoutMs: 15,
        fetchImpl: (_url, init) =>
            new Promise((_resolve, reject) => {
                init?.signal?.addEventListener('abort', () => {
                    reject(new DOMException('The operation was aborted.', 'AbortError'))
                })
            }),
    })
    assert.deepEqual(timedOut, { available: false, reason: 'timeout' })
})

test('fetchWithTimeout aborts slow requests', async () => {
    await assert.rejects(
        () =>
            fetchWithTimeout(
                'https://strapi.example/api/auth/posthog/resolve',
                {},
                15,
                (_url, init) =>
                    new Promise((_resolve, reject) => {
                        init?.signal?.addEventListener('abort', () => {
                            reject(new DOMException('The operation was aborted.', 'AbortError'))
                        })
                    })
            ),
        (err: unknown) => err instanceof DOMException && err.name === 'AbortError'
    )
})

test('fetchAndParseStrapiJson keeps deadline active while reading stalled response body', async () => {
    await assert.rejects(
        () =>
            fetchAndParseStrapiJson('https://strapi.example/api/auth/posthog/resolve', {}, 15, async (_url, init) => {
                // Headers arrive immediately, but body consumption hangs forever unless signal aborts.
                return {
                    ok: true,
                    status: 200,
                    text: () =>
                        new Promise((_resolve, reject) => {
                            init?.signal?.addEventListener('abort', () => {
                                reject(new DOMException('The operation was aborted.', 'AbortError'))
                            })
                        }),
                } as unknown as Response
            }),
        (err: unknown) => err instanceof DOMException && err.name === 'AbortError'
    )

    // Also verifies deadline holds even if an underlying stream ignores abort signal.
    await assert.rejects(
        () =>
            fetchAndParseStrapiJson('https://strapi.example/api/auth/posthog/resolve', {}, 15, async () => {
                return {
                    ok: true,
                    status: 200,
                    text: () => new Promise(() => {}),
                } as unknown as Response
            }),
        (err: unknown) => err instanceof DOMException && err.name === 'AbortError'
    )
})

test('isTransientMeFailure preserves JWT on outages while clearing on 401/403', async () => {
    assert.equal(isTransientMeFailure({ status: 401, isJson: true }), false)
    assert.equal(isTransientMeFailure({ status: 403, isJson: true }), false)
    assert.equal(isTransientMeFailure({ status: 401, isJson: false }), false)
    assert.equal(isTransientMeFailure({ status: 403, isJson: false }), false)
    assert.equal(isTransientMeFailure({ status: 401 }), false)
    assert.equal(isTransientMeFailure({ status: 403 }), false)
    assert.equal(isTransientMeFailure({ status: 400, isJson: true }), false)
    assert.equal(isTransientMeFailure({}), false)
    assert.equal(isTransientMeFailure({ status: 404, isJson: false }), true)
    assert.equal(isTransientMeFailure({ status: 408, isJson: true }), true)
    assert.equal(isTransientMeFailure({ status: 429, isJson: true }), true)
    assert.equal(isTransientMeFailure({ status: 502, isJson: false }), true)
    assert.equal(isTransientMeFailure({ status: 503, isJson: true }), true)
    assert.equal(isTransientMeFailure({ status: 200, isJson: false }), true)
    assert.equal(isTransientMeFailure({ timedOut: true }), true)
    assert.equal(isTransientMeFailure({ networkError: true }), true)

    const empty401 = await parseStrapiJsonResponse(new Response('', { status: 401 }))
    assert.equal(isTransientMeFailure({ status: empty401.status, isJson: empty401.isJson }), false)

    const html403 = await parseStrapiJsonResponse(new Response('<html>403 Forbidden</html>', { status: 403 }))
    assert.equal(isTransientMeFailure({ status: html403.status, isJson: html403.isJson }), false)

    // Definitive 401/403 must still win even when timedOut or networkError is true.
    assert.equal(isTransientMeFailure({ status: 401, timedOut: true }), false)
    assert.equal(isTransientMeFailure({ status: 403, timedOut: true }), false)
    assert.equal(isTransientMeFailure({ status: 401, networkError: true }), false)
    assert.equal(isTransientMeFailure({ status: 502, timedOut: true }), true)
    assert.equal(isTransientMeFailure({ status: 200, timedOut: true }), true)

    // 401/403 response whose body stalls past timeout must preserve status on the AbortError
    // so /me clears the revoked JWT instead of treating it as transient.
    for (const status of [401, 403]) {
        let caught: unknown
        try {
            await fetchAndParseStrapiJson('https://strapi.example/api/users/me', {}, 15, async () => ({
                ok: false,
                status,
                text: () => new Promise(() => {}),
            }) as unknown as Response)
        } catch (err) {
            caught = err
        }
        assert.ok(caught instanceof DOMException && caught.name === 'AbortError')
        assert.equal(getErrorStatus(caught), status)
        assert.deepEqual(classifyMeCatchError(caught), {
            status,
            timedOut: true,
            transientFailure: false,
        })
    }

    // 503 response with stalled body must remain transient, as must pre-header timeouts/network errors.
    let stalled503: unknown
    try {
        await fetchAndParseStrapiJson('https://strapi.example/api/users/me', {}, 15, async () => ({
            ok: false,
            status: 503,
            text: () => new Promise(() => {}),
        }) as unknown as Response)
    } catch (err) {
        stalled503 = err
    }
    assert.deepEqual(classifyMeCatchError(stalled503), {
        status: 503,
        timedOut: true,
        transientFailure: true,
    })
    assert.deepEqual(classifyMeCatchError(new DOMException('The operation was aborted.', 'AbortError')), {
        status: undefined,
        timedOut: true,
        transientFailure: true,
    })
    assert.deepEqual(classifyMeCatchError(new TypeError('Failed to fetch')), {
        status: undefined,
        timedOut: false,
        transientFailure: true,
    })
})

test('parseStrapiJsonResponse handles HTML 502 pages and empty bodies without throwing SyntaxError', async () => {
    const html502 = new Response('<!DOCTYPE html><html><body>502 Bad Gateway</body></html>', {
        status: 502,
        headers: { 'content-type': 'text/html' },
    })
    const parsedHtml = await parseStrapiJsonResponse(html502)
    assert.equal(parsedHtml.ok, false)
    assert.equal(parsedHtml.status, 502)
    assert.equal(parsedHtml.isJson, false)
    assert.equal(parsedHtml.data, null)

    const empty504 = new Response('', { status: 504 })
    const parsedEmpty = await parseStrapiJsonResponse(empty504)
    assert.equal(parsedEmpty.ok, false)
    assert.equal(parsedEmpty.status, 504)
    assert.equal(parsedEmpty.isJson, false)

    const empty204 = new Response(null, { status: 204 })
    const parsed204 = await parseStrapiJsonResponse(empty204)
    assert.equal(parsed204.ok, true)
    assert.equal(parsed204.status, 204)
    assert.equal(parsed204.isJson, false)

    const html200 = new Response('<!DOCTYPE html><html><body>Maintenance</body></html>', { status: 200 })
    const parsedHtml200 = await parseStrapiJsonResponse(html200)
    assert.equal(parsedHtml200.ok, false)
    assert.equal(parsedHtml200.isJson, false)

    const json400 = new Response(JSON.stringify({ error: { message: 'Invalid identifier or password' } }), {
        status: 400,
        headers: { 'content-type': 'application/json' },
    })
    const parsedJson = await parseStrapiJsonResponse(json400)
    assert.equal(parsedJson.ok, false)
    assert.equal(parsedJson.isJson, true)
    assert.equal(parsedJson.error, 'Invalid identifier or password')
})

test('normalizeStrapiAuthError and normalizeOAuthCallbackError map outages to friendly messages while preserving user errors', () => {
    assert.deepEqual(normalizeStrapiAuthError({ status: 502, isJson: false }), {
        message: STRAPI_UNAVAILABLE_MESSAGE,
        isStrapiUnavailable: true,
    })

    assert.deepEqual(normalizeStrapiAuthError({ timedOut: true }), {
        message: STRAPI_UNAVAILABLE_MESSAGE,
        isStrapiUnavailable: true,
    })

    assert.deepEqual(normalizeStrapiAuthError({ error: 'Unexpected token < is not valid JSON' }), {
        message: STRAPI_UNAVAILABLE_MESSAGE,
        isStrapiUnavailable: true,
    })

    assert.deepEqual(
        normalizeStrapiAuthError({
            status: 400,
            isJson: true,
            error: 'Invalid identifier or password',
        }),
        {
            message: 'Invalid identifier or password',
            isStrapiUnavailable: false,
        }
    )

    assert.deepEqual(normalizeOAuthCallbackError('access_denied', 'The user denied authorization.'), {
        message: 'The user denied authorization.',
        isStrapiUnavailable: false,
    })

    assert.deepEqual(normalizeOAuthCallbackError('server_error', '<html>502 Bad Gateway</html>'), {
        message: STRAPI_UNAVAILABLE_MESSAGE,
        isStrapiUnavailable: true,
    })
})

test('executePostHogOAuthStart aborts navigation and captures event when Strapi is down', async () => {
    const sessionStore = memoryStorage()
    const localStore = memoryStorage()
    const captured: Array<{ event: string; properties?: Record<string, unknown> }> = []
    const navigated: string[] = []
    const unavailableMessages: string[] = []

    const failed = await executePostHogOAuthStart({
        host: 'https://strapi.example',
        intent: 'link',
        currentPath: '/community/profiles/42',
        sessionStorage: sessionStore,
        localStorage: localStore,
        checkAvailability: async () => ({ available: false, status: 503, reason: 'http_error' }),
        navigateTo: (url) => navigated.push(url),
        onUnavailable: (message) => unavailableMessages.push(message),
        posthog: {
            capture: (event, properties) => captured.push({ event, properties }),
        },
    })

    assert.equal(failed.ok, false)
    assert.deepEqual(navigated, [])
    assert.equal(localStore.getItem('posthog_oauth_intent'), null)
    assert.equal(unavailableMessages[0], STRAPI_LINK_UNAVAILABLE_MESSAGE)
    assert.equal(captured.length, 1)
    assert.equal(captured[0].event, 'squeak error')
    assert.equal(captured[0].properties?.strapi_unavailable, true)
    assert.equal(captured[0].properties?.fallback, true)
    assert.equal(peekReturnPathFromStorage(sessionStore), '/community/profiles/42')

    const failedLogin = await executePostHogOAuthStart({
        host: 'https://strapi.example',
        currentPath: '/docs',
        sessionStorage: memoryStorage(),
        localStorage: localStore,
        checkAvailability: async () => ({ available: false, reason: 'timeout' }),
        navigateTo: (url) => navigated.push(url),
    })
    assert.equal(failedLogin.ok, false)
    assert.equal(failedLogin.error, STRAPI_UNAVAILABLE_MESSAGE)

    const succeeded = await executePostHogOAuthStart({
        host: 'https://strapi.example/',
        intent: 'link',
        currentPath: '/connect/posthog/redirect',
        sessionStorage: sessionStore,
        localStorage: localStore,
        checkAvailability: async () => ({ available: true, status: 204, reason: 'ok' }),
        navigateTo: (url) => navigated.push(url),
    })

    assert.equal(succeeded.ok, true)
    assert.deepEqual(navigated, ['https://strapi.example/api/connect/posthog'])
    assert.equal(localStore.getItem('posthog_oauth_intent'), 'link')
    // Must keep the original starting path instead of overwriting it with /connect/posthog/redirect.
    assert.equal(peekReturnPathFromStorage(sessionStore), '/community/profiles/42')
    assert.equal(consumeReturnPathFromStorage(sessionStore), '/community/profiles/42')
    assert.equal(consumeReturnPathFromStorage(sessionStore), null)

    saveReturnPathToStorage(sessionStore, 'https://evil.example')
    assert.equal(peekReturnPathFromStorage(sessionStore), null)
})

test('executePostHogOAuthStart aborts link OAuth when localStorage.setItem throws or storage is missing', async () => {
    const sessionStore = memoryStorage()
    const failingLocalStore = {
        getItem: () => null,
        setItem: () => {
            throw new DOMException('QuotaExceededError', 'QuotaExceededError')
        },
        removeItem: () => {},
    }

    const navigated: string[] = []
    const unavailableMessages: string[] = []
    const captured: Array<{ event: string; properties?: Record<string, unknown> }> = []

    const failedOnThrow = await executePostHogOAuthStart({
        host: 'https://strapi.example',
        intent: 'link',
        currentPath: '/community/profile',
        sessionStorage: sessionStore,
        localStorage: failingLocalStore,
        checkAvailability: async () => ({ available: true, status: 204, reason: 'ok' }),
        navigateTo: (url) => navigated.push(url),
        onUnavailable: (message) => unavailableMessages.push(message),
        posthog: {
            capture: (event, properties) => captured.push({ event, properties }),
        },
    })

    assert.deepEqual(failedOnThrow, {
        ok: false,
        error: STRAPI_LINK_UNAVAILABLE_MESSAGE,
        reason: 'storage_error',
    })
    assert.deepEqual(navigated, [])
    assert.deepEqual(unavailableMessages, [STRAPI_LINK_UNAVAILABLE_MESSAGE])
    assert.equal(captured.length, 1)
    assert.equal(captured[0].event, 'squeak error')
    assert.equal(captured[0].properties?.intent, 'link')
    assert.equal(captured[0].properties?.strapi_unavailable, false)
    assert.equal(captured[0].properties?.reason, 'storage_error')

    const failedOnNullStorage = await executePostHogOAuthStart({
        host: 'https://strapi.example',
        intent: 'link',
        currentPath: '/community/profile',
        sessionStorage: sessionStore,
        localStorage: null,
        checkAvailability: async () => ({ available: true, status: 204, reason: 'ok' }),
        navigateTo: (url) => navigated.push(url),
        onUnavailable: (message) => unavailableMessages.push(message),
        posthog: {
            capture: (event, properties) => captured.push({ event, properties }),
        },
    })

    assert.deepEqual(failedOnNullStorage, {
        ok: false,
        error: STRAPI_LINK_UNAVAILABLE_MESSAGE,
        reason: 'storage_error',
    })
    assert.deepEqual(navigated, [])
    assert.equal(unavailableMessages.length, 2)
    assert.equal(captured.length, 2)

    const loginWithoutStorage = await executePostHogOAuthStart({
        host: 'https://strapi.example',
        currentPath: '/docs',
        sessionStorage: sessionStore,
        localStorage: null,
        checkAvailability: async () => ({ available: true, status: 204, reason: 'ok' }),
        navigateTo: (url) => navigated.push(url),
    })

    assert.deepEqual(loginWithoutStorage, { ok: true })
    assert.deepEqual(navigated, ['https://strapi.example/api/connect/posthog'])
})
