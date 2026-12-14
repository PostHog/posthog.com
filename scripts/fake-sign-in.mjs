import http from 'node:http'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'

const usage = `usage: pnpm fake-sign-in --profile <id> [--port 8002]
Serves http://localhost:<--port>, a proxy to the dev server at http://localhost:$PORT (default 8001), signed in as community profile <id>.
Writes the site makes with fetch to the community API are not sent.`

const fakeJwt = 'fake-sign-in-jwt'
const defaultListenPort = '8002'
const defaultDevServerPort = '8001'
const hopByHopHeaders = [
    'connection',
    'keep-alive',
    'proxy-authenticate',
    'proxy-authorization',
    'proxy-connection',
    'te',
    'trailer',
    'transfer-encoding',
    'upgrade',
]
const doctypeSearchLimit = 1024

function readFlag(argv, flagName) {
    const flagIndex = argv.indexOf(flagName)
    if (flagIndex === -1) return undefined
    return argv[flagIndex + 1]
}

function parsePort(text) {
    if (!/^\d{1,5}$/.test(text ?? '')) return undefined
    const port = Number(text)
    if (port < 1 || port > 65535) return undefined
    return port
}

function readOptions(argv, env) {
    const profileIdText = readFlag(argv, '--profile') ?? ''
    const listenPort = parsePort(readFlag(argv, '--port') ?? defaultListenPort)
    const devServerPort = parsePort(env.PORT || defaultDevServerPort)
    if (!/^[1-9]\d{0,14}$/.test(profileIdText) || !listenPort || !devServerPort) {
        console.error(usage)
        process.exit(1)
    }
    return { profileId: Number(profileIdText), listenPort, upstreamUrl: new URL(`http://localhost:${devServerPort}`) }
}

function readCommunityApiHosts() {
    for (const envFileName of ['.env.development.local', '.env.development']) {
        dotenv.config({ path: fileURLToPath(new URL(`../${envFileName}`, import.meta.url)) })
    }
    const configuredHosts = [process.env.GATSBY_SQUEAK_API_HOST, process.env.GATSBY_SQUEAK_AUTH_HOST]
    return [...new Set(configuredHosts.filter(Boolean).map((host) => new URL(host).origin))]
}

function withoutHeaders(headers, headerNames) {
    return Object.fromEntries(Object.entries(headers).filter(([headerName]) => !headerNames.includes(headerName)))
}

function withoutHopByHopHeaders(headers) {
    const namedInConnection = (headers.connection ?? '').split(',').map((name) => name.trim().toLowerCase())
    return withoutHeaders(headers, [...hopByHopHeaders, ...namedInConnection])
}

async function buildReaderRecord(apiHost, profileId) {
    const profileQuery = new URLSearchParams({
        'populate[avatar]': 'true',
        'populate[achievements][populate][achievement][fields][0]': 'id',
    })
    const profileUrl = new URL(`/api/profiles/${profileId}?${profileQuery}`, apiHost)
    const profileResponse = await fetch(profileUrl)
    if (!profileResponse.ok)
        throw new Error(`GET ${profileUrl.origin}${profileUrl.pathname} returned ${profileResponse.status}`)
    const { data: profileRecord } = await profileResponse.json()
    const profile = profileRecord.attributes
    const avatarRecord = profile.avatar?.data
    return {
        id: profileId,
        username: `fake-sign-in-${profileId}`,
        provider: 'posthog',
        confirmed: true,
        blocked: false,
        createdAt: profile.createdAt,
        role: { type: 'authenticated' },
        hasPosthogLogin: true,
        distinctId: 'fake-sign-in',
        learnProgress: null,
        profile: {
            id: profileId,
            firstName: profile.firstName,
            lastName: profile.lastName,
            color: profile.color,
            gravatarURL: profile.gravatarURL,
            avatar: avatarRecord ? { id: avatarRecord.id, url: avatarRecord.attributes.url } : null,
            achievements: (profile.achievements ?? []).map((earned) => ({
                achievement: { id: earned.achievement.data.id },
            })),
            bookmarks: [],
            postLikes: [],
            roadmapLikes: [],
            images: [],
        },
    }
}

function signInInBrowser(apiOrigins, jwt, reader) {
    localStorage.setItem('jwt', jwt)
    const sendFetch = window.fetch.bind(window)
    const jsonResponse = (body, status) =>
        new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
    const originOf = (requestUrl) => {
        requestUrl.hostname = requestUrl.hostname.replace(/\.$/, '')
        return requestUrl.origin
    }
    window.fetch = async function fakeSignInFetch(input, init) {
        const request = new Request(input, init)
        const requestUrl = new URL(request.url)
        if (!apiOrigins.includes(originOf(requestUrl))) return sendFetch(request)
        const path = requestUrl.pathname
        const isRead = request.method === 'GET' || request.method === 'HEAD'
        if (!isRead) {
            console.warn(`[fake sign-in] not sent: ${request.method} ${path}`)
            const unauthorizedBody = {
                data: null,
                error: {
                    status: 401,
                    name: 'UnauthorizedError',
                    message: 'Missing or invalid credentials',
                    details: {},
                },
            }
            return jsonResponse(unauthorizedBody, 401)
        }
        if (path === '/api/users/me') return jsonResponse(reader, 200)
        if (path === '/api/profile/notifications') return jsonResponse([], 200)
        const headersWithoutAuthorization = new Headers(request.headers)
        headersWithoutAuthorization.delete('authorization')
        return sendFetch(new Request(request, { headers: headersWithoutAuthorization }))
    }
}

function buildPageScript(reader, apiHosts) {
    const scriptArguments = [apiHosts, fakeJwt, reader].map((value) => JSON.stringify(value).replace(/</g, '\\u003c'))
    return `<script data-fake-sign-in>(${signInInBrowser})(${scriptArguments.join(', ')});</script>`
}

function findPageScriptOffset(documentStart, isComplete) {
    const text = documentStart.toString('latin1')
    const doctype = /^\s*<!doctype[^>]*>/i.exec(text)
    if (doctype) return doctype[0].length
    const mayStillBeDoctype = '<!doctype'.startsWith(text.trimStart().slice(0, 9).toLowerCase())
    const isUndecided = mayStillBeDoctype && !isComplete && text.length < doctypeSearchLimit
    if (isUndecided) return undefined
    return 0
}

function sendHtmlWithPageScript(upstreamResponse, response, pageScript) {
    const pageScriptBytes = Buffer.from(pageScript, 'utf8')
    const headers = withoutHeaders(withoutHopByHopHeaders(upstreamResponse.headers), [
        'etag',
        'last-modified',
        'content-length',
    ])
    const upstreamLength = upstreamResponse.headers['content-length']
    if (/^\d+$/.test(upstreamLength ?? ''))
        headers['content-length'] = String(Number(upstreamLength) + pageScriptBytes.length)
    response.writeHead(upstreamResponse.statusCode, { ...headers, 'cache-control': 'no-store' })
    let documentStart = Buffer.alloc(0)
    const writeDocumentStart = (isComplete) => {
        const insertAt = findPageScriptOffset(documentStart, isComplete)
        if (insertAt === undefined) return false
        response.write(
            Buffer.concat([documentStart.subarray(0, insertAt), pageScriptBytes, documentStart.subarray(insertAt)])
        )
        return true
    }
    const collectDocumentStart = (chunk) => {
        documentStart = Buffer.concat([documentStart, chunk])
        if (!writeDocumentStart(false)) return
        upstreamResponse.off('data', collectDocumentStart)
        upstreamResponse.off('end', endShortDocument)
        upstreamResponse.pipe(response)
    }
    const endShortDocument = () => {
        writeDocumentStart(true)
        response.end()
    }
    upstreamResponse.on('data', collectDocumentStart)
    upstreamResponse.on('end', endShortDocument)
}

function forwardUpgrade(request, clientSocket, firstBytes, upstreamUrl) {
    const upstreamSocket = net.connect(Number(upstreamUrl.port), upstreamUrl.hostname, () => {
        const headerLines = []
        for (let i = 0; i < request.rawHeaders.length; i += 2) {
            headerLines.push(`${request.rawHeaders[i]}: ${request.rawHeaders[i + 1]}`)
        }
        upstreamSocket.write(`${request.method} ${request.url} HTTP/1.1\r\n${headerLines.join('\r\n')}\r\n\r\n`)
        if (firstBytes.length) upstreamSocket.write(firstBytes)
        upstreamSocket.pipe(clientSocket)
        clientSocket.pipe(upstreamSocket)
    })
    upstreamSocket.on('error', () => clientSocket.destroy())
    clientSocket.on('error', () => upstreamSocket.destroy())
}

function answerBadGateway(response, reason) {
    if (response.headersSent || response.destroyed) return response.destroy()
    response.writeHead(502, { 'content-type': 'text/plain' })
    response.end(`fake sign-in: ${reason}`)
}

function startProxy({ listenPort, upstreamUrl }, pageScript) {
    const server = http.createServer((request, response) => {
        const headers = withoutHeaders(withoutHopByHopHeaders(request.headers), ['if-none-match', 'if-modified-since'])
        const upstreamRequest = http.request(
            {
                host: upstreamUrl.hostname,
                port: Number(upstreamUrl.port),
                method: request.method,
                path: request.url,
                headers: { ...headers, 'accept-encoding': 'identity' },
            },
            (upstreamResponse) => {
                upstreamResponse.on('close', () => {
                    if (!upstreamResponse.complete) response.destroy()
                })
                const { statusCode } = upstreamResponse
                if (statusCode < 100 || statusCode > 999) {
                    upstreamResponse.resume()
                    return answerBadGateway(response, `dev server sent status ${statusCode}`)
                }
                const isHtml = (upstreamResponse.headers['content-type'] ?? '').includes('text/html')
                const hasBody = request.method !== 'HEAD' && ![204, 304].includes(statusCode)
                if (isHtml && hasBody) return sendHtmlWithPageScript(upstreamResponse, response, pageScript)
                response.writeHead(statusCode, withoutHopByHopHeaders(upstreamResponse.headers))
                upstreamResponse.pipe(response)
            }
        )
        upstreamRequest.on('error', (error) =>
            answerBadGateway(response, `dev server ${upstreamUrl.origin} unreachable (${error.code ?? error.message})`)
        )
        response.on('close', () => {
            if (!response.writableFinished) upstreamRequest.destroy()
        })
        request.pipe(upstreamRequest)
    })
    server.on('upgrade', (request, clientSocket, firstBytes) =>
        forwardUpgrade(request, clientSocket, firstBytes, upstreamUrl)
    )
    return server.listen(listenPort, '127.0.0.1')
}

const options = readOptions(process.argv.slice(2), process.env)
const communityApiHosts = readCommunityApiHosts()
if (!process.env.GATSBY_SQUEAK_API_HOST) {
    console.error('fake sign-in: GATSBY_SQUEAK_API_HOST is not set in the environment or .env.development')
    process.exit(1)
}
const reader = await buildReaderRecord(process.env.GATSBY_SQUEAK_API_HOST, options.profileId).catch((error) => {
    console.error(`fake sign-in: cannot read profile ${options.profileId}: ${error.message}`)
    process.exit(1)
})
const proxy = startProxy(options, buildPageScript(reader, communityApiHosts))
proxy.on('listening', () => {
    const readerName = JSON.stringify(`${reader.profile.firstName} ${reader.profile.lastName}`)
    console.log(
        `fake sign-in on http://localhost:${options.listenPort} -> ${options.upstreamUrl.origin} as ${readerName} (profile ${options.profileId})`
    )
})
