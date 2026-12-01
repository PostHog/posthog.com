import http from 'node:http'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'

const usage = `usage: pnpm fake-sign-in --profile <id> [--port 8002]
Serves http://localhost:<--port>, a proxy to the dev server at http://localhost:$PORT (default 8001), signed in as community profile <id>.`

const fakeJwt = 'fake-sign-in-jwt'
const defaultListenPort = 8002
const defaultDevServerPort = 8001

function readFlag(argv, flagName) {
    const flagIndex = argv.indexOf(flagName)
    if (flagIndex === -1) return undefined
    return argv[flagIndex + 1]
}

function readOptions(argv, env) {
    const profileId = Number(readFlag(argv, '--profile'))
    const listenPort = Number(readFlag(argv, '--port') ?? defaultListenPort)
    if (!Number.isInteger(profileId) || profileId <= 0 || !Number.isInteger(listenPort)) {
        console.error(usage)
        process.exit(1)
    }
    const upstreamUrl = new URL(`http://localhost:${env.PORT || defaultDevServerPort}`)
    return { profileId, listenPort, upstreamUrl }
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
        Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }))
    const urlOf = (input) => {
        if (typeof input === 'string') return input
        if (input instanceof URL) return input.href
        return input.url
    }
    window.fetch = function fakeSignInFetch(input, init) {
        const requestUrl = new URL(urlOf(input), window.location.href)
        if (!apiOrigins.includes(requestUrl.origin)) return sendFetch(input, init)
        const request = new Request(input, init)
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

function injectPageScript(html, pageScript) {
    const headOpenTag = /<head(\s[^>]*)?>/i.exec(html)
    if (!headOpenTag) return pageScript + html
    const insertAt = headOpenTag.index + headOpenTag[0].length
    return html.slice(0, insertAt) + pageScript + html.slice(insertAt)
}

function sendHtmlWithPageScript(upstreamResponse, response, pageScript) {
    const bodyChunks = []
    upstreamResponse.on('data', (chunk) => bodyChunks.push(chunk))
    upstreamResponse.on('end', () => {
        const html = Buffer.from(injectPageScript(Buffer.concat(bodyChunks).toString('utf8'), pageScript), 'utf8')
        const headers = withoutHeaders(upstreamResponse.headers, ['etag', 'last-modified', 'transfer-encoding'])
        response.writeHead(upstreamResponse.statusCode, {
            ...headers,
            'content-length': String(html.length),
            'cache-control': 'no-store',
        })
        response.end(html)
    })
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

function startProxy({ listenPort, upstreamUrl }, pageScript) {
    const server = http.createServer((request, response) => {
        const headers = withoutHeaders(request.headers, ['if-none-match', 'if-modified-since'])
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
                const isHtml = (upstreamResponse.headers['content-type'] ?? '').includes('text/html')
                const hasBody = request.method !== 'HEAD' && ![204, 304].includes(upstreamResponse.statusCode)
                if (isHtml && hasBody) return sendHtmlWithPageScript(upstreamResponse, response, pageScript)
                response.writeHead(upstreamResponse.statusCode, upstreamResponse.rawHeaders)
                upstreamResponse.pipe(response)
            }
        )
        upstreamRequest.on('error', (error) => {
            if (response.headersSent) return response.destroy(error)
            response.writeHead(502, { 'content-type': 'text/plain' })
            response.end(`fake sign-in: dev server ${upstreamUrl.origin} unreachable (${error.code ?? error.message})`)
        })
        request.pipe(upstreamRequest)
    })
    server.on('upgrade', (request, clientSocket, firstBytes) =>
        forwardUpgrade(request, clientSocket, firstBytes, upstreamUrl)
    )
    return server.listen(listenPort)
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
    const { firstName, lastName } = reader.profile
    console.log(
        `fake sign-in on http://localhost:${options.listenPort} -> ${options.upstreamUrl.origin} as ${firstName} ${lastName} (profile ${options.profileId})`
    )
})
