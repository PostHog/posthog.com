import assert from 'node:assert/strict'
import { test, type TestContext } from 'node:test'

import middleware, { config } from './middleware.ts'
import { MCP_SERVER_URL } from './src/constants/index.ts'

const page = 'https://posthog.com/docs/product-analytics'
const SUBREQUEST_HEADER = 'x-posthog-middleware-subrequest'

test('serves Markdown on consecutive requests from each supported agent', async (t) => {
    t.mock.method(globalThis, 'fetch', async () => new Response('# Product analytics'))

    for (const agent of ['ChatGPT-User', 'Claude-User', 'Perplexity-User', 'chatgpt-user']) {
        for (let i = 0; i < 3; i++) {
            const response = await middleware(
                new Request(page, { headers: { 'user-agent': `Mozilla/5.0 ${agent}/1.0` } })
            )
            assert.equal(response?.status, 200, `${agent}, request ${i + 1}`)
            assert.equal(response.headers.get('content-type'), 'text/markdown; charset=utf-8')
            assert.equal(response.headers.get('vary'), 'Accept, User-Agent')
            assert.equal(await response.text(), '# Product analytics')
        }
    }
})

test('gives agents the HTML when their Accept names text/html, as the Codex fetcher sends', async (t) => {
    const fetch = t.mock.method(globalThis, 'fetch', async () => new Response('# Product analytics'))
    const codexAccept = 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'

    for (const agent of ['ChatGPT-User', 'Claude-User', 'Perplexity-User']) {
        const request = new Request(page, {
            headers: { 'user-agent': `Mozilla/5.0 ${agent}/1.0`, accept: codexAccept },
        })
        assert.equal(await middleware(request), undefined, agent)
    }
    assert.equal(fetch.mock.callCount(), 0)

    const response = await middleware(
        new Request(page, { headers: { 'user-agent': 'ChatGPT-User/1.0', accept: 'text/markdown, text/html, */*' } })
    )
    assert.equal(response?.headers.get('content-type'), 'text/markdown; charset=utf-8')
})

test('weighs text/markdown against text/html in Accept', async (t) => {
    t.mock.method(globalThis, 'fetch', async () => new Response('# Product analytics'))
    const cases: [string, string, string | undefined][] = [
        ['Mozilla/5.0', 'text/markdown,text/html;q=0.9,*/*;q=0.5', 'text/markdown; charset=utf-8'],
        ['Mozilla/5.0', 'text/html,text/plain,text/markdown', 'text/markdown; charset=utf-8'],
        ['Mozilla/5.0', 'text/html,application/json;q=0.8,text/markdown;q=0.7,*/*;q=0.5', undefined],
        ['Mozilla/5.0', 'text/markdown;q=0.5, */*', undefined],
        ['Mozilla/5.0', 'text/markdown;q=0', undefined],
        ['ChatGPT-User/1.0', 'text/html;q=0, */*', 'text/markdown; charset=utf-8'],
        ['ChatGPT-User/1.0', 'text/html;q=0, text/*;q=0, */*', undefined],
    ]

    for (const [agent, accept, contentType] of cases) {
        const response = await middleware(new Request(page, { headers: { 'user-agent': agent, accept } }))
        assert.equal(response?.headers.get('content-type'), contentType, accept)
    }
})

test('leaves browsers, crawlers, and unrelated user agents alone', async (t) => {
    const fetch = t.mock.method(globalThis, 'fetch', async () => new Response())

    for (const agent of ['', 'Mozilla/5.0', 'Googlebot', 'ClaudeBot', 'GPTBot', 'NotChatGPT-User']) {
        assert.equal(await middleware(new Request(page, { headers: { 'user-agent': agent } })), undefined)
    }
    assert.equal(fetch.mock.callCount(), 0)
})

test('honors explicit Markdown requests and fetches the sibling without a trailing slash', async (t) => {
    const fetch = t.mock.method(
        globalThis,
        'fetch',
        async () => new Response('# Product analytics', { headers: { 'cache-control': 'public, max-age=60' } })
    )

    const response = await middleware(new Request(`${page}/`, { headers: { accept: 'text/markdown' } }))
    assert.equal(await response?.text(), '# Product analytics')
    assert.equal(response.headers.get('cache-control'), 'public, max-age=60')
    assert.equal(fetch.mock.callCount(), 1)
    assert.equal(String(fetch.mock.calls[0].arguments[0]), `${page}.md`)
    assert.equal(new Headers(fetch.mock.calls[0].arguments[1]?.headers).get(SUBREQUEST_HEADER), '1')
})

test('does not fetch another sibling for a Markdown URL', async (t) => {
    const fetch = t.mock.method(globalThis, 'fetch', async () => new Response())

    assert.equal(await middleware(new Request(`${page}.md`, { headers: { 'user-agent': 'ChatGPT-User' } })), undefined)
    assert.equal(fetch.mock.callCount(), 0)
})

test('falls through when no Markdown sibling exists', async (t) => {
    t.mock.method(globalThis, 'fetch', async () => new Response('Not found', { status: 404 }))

    assert.equal(await middleware(new Request(page, { headers: { 'user-agent': 'ChatGPT-User' } })), undefined)
})

test('serves the MCP page brief to agents that fetch /mcp for a user', async (t) => {
    const fetch = t.mock.method(globalThis, 'fetch', async () => new Response('# PostHog MCP server'))

    const response = await middleware(
        new Request('https://posthog.com/mcp', { headers: { 'user-agent': 'Claude-User/1.0' } })
    )
    assert.equal(await response?.text(), '# PostHog MCP server')
    assert.equal(String(fetch.mock.calls[0].arguments[0]), 'https://posthog.com/mcp.md')
})

test('serves the scale brief to agents that fetch /scale for a user', async (t) => {
    const fetch = t.mock.method(globalThis, 'fetch', async () => new Response('# PostHog at scale'))

    const response = await middleware(
        new Request('https://posthog.com/scale', { headers: { accept: 'text/markdown' } })
    )
    assert.equal(await response?.text(), '# PostHog at scale')
    assert.equal(String(fetch.mock.calls[0].arguments[0]), 'https://posthog.com/scale.md')
})

test('serves the Slack app brief when /slack is asked for as Markdown', async (t) => {
    const fetch = t.mock.method(globalThis, 'fetch', async () => new Response('# PostHog Slack app'))

    assert.ok(config.matcher.includes('/slack'))
    const response = await middleware(
        new Request('https://posthog.com/slack', { headers: { accept: 'text/markdown' } })
    )
    assert.equal(await response?.text(), '# PostHog Slack app')
    assert.equal(String(fetch.mock.calls[0].arguments[0]), 'https://posthog.com/slack.md')
})

test('serves the CLI brief to agents that fetch /cli for a user', async (t) => {
    const fetch = t.mock.method(globalThis, 'fetch', async () => new Response('# hog, the PostHog CLI'))

    assert.ok(config.matcher.includes('/cli'))
    const response = await middleware(
        new Request('https://posthog.com/cli', { headers: { 'user-agent': 'Claude-User' } })
    )
    assert.equal(await response?.text(), '# hog, the PostHog CLI')
    assert.equal(String(fetch.mock.calls[0].arguments[0]), 'https://posthog.com/cli.md')
})

test('serves the FAQ and the pricing page as Markdown to agents that fetch them for a user', async (t) => {
    const fetch = t.mock.method(globalThis, 'fetch', async () => new Response('# Page'))

    for (const path of ['/faq', '/pricing']) {
        assert.ok(config.matcher.includes(path), path)
        const response = await middleware(
            new Request(`https://posthog.com${path}`, { headers: { 'user-agent': 'ChatGPT-User/1.0' } })
        )
        assert.equal(await response?.text(), '# Page', path)
        assert.equal(String(fetch.mock.calls.at(-1)?.arguments[0]), `https://posthog.com${path}.md`)
    }
})

const mcpClientHeaders = { accept: 'application/json, text/event-stream', 'content-type': 'application/json' }

// An MCP message as a client sends it. `new Request` sets no content-length, but a client over the network does.
function mcpPost(url: string, body: string, headers: Record<string, string> = {}): Request {
    const length = String(new TextEncoder().encode(body).length)
    return new Request(url, {
        method: 'POST',
        headers: { ...mcpClientHeaders, 'content-length': length, ...headers },
        body,
    })
}

test('answers MCP clients pointed at a page with a JSON-RPC error that names the MCP server', async (t) => {
    const fetch = t.mock.method(globalThis, 'fetch', async () => new Response('# PostHog MCP server'))
    const initialize = { jsonrpc: '2.0', id: 0, method: 'initialize', params: {} }

    for (const path of ['/docs/model-context-protocol', '/docs/product-analytics', '/mcp', '/mcp.md']) {
        const response = await middleware(
            mcpPost(`https://posthog.com${path}`, JSON.stringify(initialize), { 'user-agent': 'Claude-User' })
        )
        assert.equal(response?.status, 200, path)
        assert.equal(response.headers.get('content-type'), 'application/json')
        const { jsonrpc, id, error } = await response.json()
        assert.deepEqual({ jsonrpc, id, code: error.code }, { jsonrpc: '2.0', id: 0, code: -32600 })
        assert.ok(error.message.includes(MCP_SERVER_URL), path)
    }
    assert.equal(fetch.mock.callCount(), 0)
})

test('echoes only a JSON-RPC id it read from a small body', async () => {
    const initialize = (id: unknown, padding = '') =>
        JSON.stringify({ jsonrpc: '2.0', id, method: 'initialize', params: { padding } })
    const cases: [string, Request, string | number | null][] = [
        ['string id', mcpPost(page, initialize('a1')), 'a1'],
        ['malformed body', mcpPost(page, '{"jsonrpc":'), null],
        ['object id', mcpPost(page, initialize({ a: 1 })), null],
        ['boolean id', mcpPost(page, initialize(true)), null],
        ['body over 64 KB', mcpPost(page, initialize(1, 'x'.repeat(64 * 1024))), null],
        [
            'body over 64 KB with a small content-length',
            mcpPost(page, initialize(1, 'x'.repeat(64 * 1024)), { 'content-length': '100' }),
            null,
        ],
        [
            'no content-length',
            new Request(page, { method: 'POST', headers: mcpClientHeaders, body: initialize(1) }),
            null,
        ],
    ]
    for (const [name, request, expected] of cases) {
        const response = await middleware(request)
        const { id, error } = await response?.json()
        assert.equal(id, expected, name)
        assert.ok(error.message.includes(MCP_SERVER_URL), name)
    }
})

test('answers an SSE client with the hint in a 405', async () => {
    const sse = await middleware(new Request(page, { headers: { accept: 'text/event-stream' } }))
    assert.equal(sse?.status, 405)
    assert.ok((await sse.text()).includes(MCP_SERVER_URL))
})

function enableLog(t: TestContext): void {
    process.env.MIDDLEWARE_LOG_ENABLED = 'true'
    t.after(() => {
        delete process.env.MIDDLEWARE_LOG_ENABLED
    })
}

// Answers the `.md` sibling fetch and collects the request lines the middleware logs.
function mockSiblingAndLog(t: TestContext, markdownStatus = 200): Record<string, unknown>[] {
    t.mock.method(globalThis, 'fetch', async () => new Response('# Product analytics', { status: markdownStatus }))
    const lines: Record<string, unknown>[] = []
    t.mock.method(console, 'log', (line: string) => lines.push(JSON.parse(line)))
    return lines
}

test('logs the request and the Markdown served, with values only for allowlisted headers and parameters', async (t) => {
    enableLog(t)
    const lines = mockSiblingAndLog(t)
    const headers = {
        'user-agent': 'Claude-User (claude-code/2.1.0; +https://support.anthropic.com/)',
        accept: '*/*',
        'accept-language': 'en',
        'sec-fetch-site': 'none',
        'sec-purpose': 'prefetch',
        'signature-agent': '"https://agent.example.com"',
        'x-vercel-id': 'fra1::iad1::test1-1700000000000-000000000001',
        'x-vercel-ip-country': 'DE',
        'x-vercel-ip-city': 'Berlin',
        'x-vercel-ja3-digest': 'test-ja3-digest',
        'x-vercel-ja4-digest': 't13d1516h2_8daaf6152771_test',
        'x-vercel-ip-as-number': '64500',
        'mcp-protocol-version': '2025-06-18',
        'if-none-match': '"test-etag"',
        'cf-worker': 'example.com',
        'x-anthropic-client': 'test-client',
    }

    const response = await middleware(
        new Request(`${page}?utm_source=example&ref=hn&token=test-secret-1&next=test-secret-2`, {
            headers: {
                ...headers,
                cookie: 'ph_phc_test_posthog=test-secret-3',
                authorization: 'Bearer test-secret-4',
                'x-forwarded-for': '203.0.113.7',
                'x-real-ip': '203.0.113.8',
                'x-session': 'test-secret-5',
                from: 'test-secret-6@example.com',
                'cf-connecting-ip': '203.0.113.9',
            },
        })
    )

    assert.equal(await response?.text(), '# Product analytics')
    assert.equal(lines.length, 1)
    assert.doesNotMatch(JSON.stringify(lines[0]), /test-secret|203\.0\.113/)
    const { markdown_fetch_ms, ...line } = lines[0]
    assert.equal(typeof markdown_fetch_ms, 'number')
    assert.deepEqual(line, {
        type: 'docs_request',
        method: 'GET',
        url: '/docs/product-analytics?utm_source=example&ref=hn&token=REDACTED&next=REDACTED',
        served_format: 'markdown',
        negotiation: 'served',
        markdown_reason: 'agent_fetcher',
        request_headers: headers,
        other_header_names: [
            'authorization',
            'cf-connecting-ip',
            'cookie',
            'from',
            'x-forwarded-for',
            'x-real-ip',
            'x-session',
        ],
    })
})

test('logs an email address in the path as {email}', async (t) => {
    enableLog(t)
    const lines = mockSiblingAndLog(t)

    await middleware(new Request('https://posthog.com/docs/someone%40example.com/setup'))

    assert.equal(lines[0].url, '/docs/{email}/setup')
})

test('logs why no Markdown was served, and requests for a Markdown URL', async (t) => {
    enableLog(t)
    const lines = mockSiblingAndLog(t, 404)

    await middleware(new Request(page, { headers: { 'user-agent': 'Mozilla/5.0', accept: 'text/html' } }))
    await middleware(new Request(page, { headers: { 'user-agent': 'ChatGPT-User/1.0' } }))
    await middleware(new Request(page, { headers: { accept: 'text/markdown' } }))
    await middleware(new Request(`${page}.md`, { headers: { 'user-agent': 'curl/8.0' } }))
    await middleware(new Request(page, { method: 'POST', headers: mcpClientHeaders, body: '{}' }))

    assert.deepEqual(
        lines.map((line) => [line.served_format, line.negotiation, line.markdown_reason]),
        [
            ['html', 'not_requested', undefined],
            ['html', 'no_sibling', 'agent_fetcher'],
            ['html', 'no_sibling', 'accept'],
            ['markdown', 'markdown_url', undefined],
            ['mcp_error', 'mcp_client', undefined],
        ]
    )
    assert.equal(typeof lines[1].markdown_fetch_ms, 'number')
})

test("logs nothing when off, outside /docs and /pricing, or for the middleware's own Markdown fetch", async (t) => {
    const lines = mockSiblingAndLog(t)
    await middleware(new Request(page, { headers: { 'user-agent': 'Claude-User' } }))
    assert.equal(lines.length, 0)

    enableLog(t)
    await middleware(new Request(`${page}.md`, { headers: { [SUBREQUEST_HEADER]: '1' } }))
    await middleware(new Request('https://posthog.com/blog/some-post', { headers: { 'user-agent': 'Claude-User' } }))
    await middleware(new Request('https://posthog.com/docsearch', { headers: { 'user-agent': 'Claude-User' } }))
    await middleware(
        new Request('https://posthog.com/pricing-calculator', { headers: { 'user-agent': 'Claude-User' } })
    )
    assert.equal(lines.length, 0)

    await middleware(new Request('https://posthog.com/docs', { headers: { 'user-agent': 'Claude-User' } }))
    await middleware(new Request('https://posthog.com/pricing/', { headers: { 'user-agent': 'Mozilla/5.0' } }))
    assert.equal(lines.length, 2)
})

function enableChaining(t: TestContext): void {
    process.env.MIDDLEWARE_CHAIN_LINKS = 'true'
    t.after(() => {
        delete process.env.MIDDLEWARE_CHAIN_LINKS
    })
}

const linkedMarkdown = [
    '# Product analytics',
    '[Events](https://posthog.com/docs/data/events.md) and [actions](/docs/data/actions.md#matching).',
    '[Funnels](https://posthog.com/docs/product-analytics/funnels.md?tab=web)',
    '[Below](#insights), [the blog](https://posthog.com/blog/post.md), [GitHub](https://github.com/PostHog/posthog).',
    '```md',
    '[Events](/docs/data/events.md)',
    '```',
].join('\n')

// Answers every fetch with `linkedMarkdown`, as Vercel serves a `.md` file, and collects the logged lines.
function mockLinkedMarkdownAndLog(t: TestContext) {
    const fetch = t.mock.method(
        globalThis,
        'fetch',
        async () => new Response(linkedMarkdown, { headers: { 'content-type': 'text/plain; charset=utf-8' } })
    )
    const lines: Record<string, unknown>[] = []
    t.mock.method(console, 'log', (line: string) => lines.push(JSON.parse(line)))
    return { fetch, lines }
}

test('ties a request for a linked page to the response that linked it', async (t) => {
    enableLog(t)
    enableChaining(t)
    const { fetch, lines } = mockLinkedMarkdownAndLog(t)
    const agent = { 'user-agent': 'Claude-User (claude-code/2.1.0; +https://support.anthropic.com/)' }

    const first = await middleware(new Request(page, { headers: agent }))
    const firstBody = (await first?.text()) || ''
    const firstId = lines[0].chain_id
    assert.match(String(firstId), /^product-analytics\.[0-9a-z]{1,7}$/)
    assert.equal(
        firstBody,
        linkedMarkdown
            .replace('events.md)', `events.md?doc_ctx=${firstId})`)
            .replace('actions.md#matching', `actions.md?doc_ctx=${firstId}#matching`)
            .replace('funnels.md?tab=web', `funnels.md?tab=web&doc_ctx=${firstId}`)
    )
    assert.equal(first?.headers.get('cache-control'), 'private, no-store')
    assert.equal(first?.headers.get('link'), '<https://posthog.com/docs/product-analytics>; rel="canonical"')

    const second = await middleware(
        new Request(`https://posthog.com/docs/data/events.md?doc_ctx=${firstId}`, { headers: agent })
    )
    const secondId = lines[1].chain_id
    assert.match(String(secondId), /^data\/events\.[0-9a-z]{1,7}$/)
    assert.match((await second?.text()) || '', new RegExp(`events\\.md\\?doc_ctx=${secondId}\\)`))
    assert.equal(second?.headers.get('content-type'), 'text/plain; charset=utf-8')
    assert.equal(String(fetch.mock.calls[1].arguments[0]), 'https://posthog.com/docs/data/events.md')

    // Anyone can write the parameter, so the log keeps only a value in the shape the middleware writes.
    await middleware(new Request(`${page}.md?doc_ctx=phx_test-secret_${'x'.repeat(40)}`, { headers: agent }))

    const chatGpt = {
        'user-agent': 'Mozilla/5.0 AppleWebKit/537.36; compatible; ChatGPT-User/1.0; +https://openai.com/bot',
    }
    const third = await middleware(new Request('https://posthog.com/docs/data/events.md', { headers: chatGpt }))
    assert.match((await third?.text()) || '', /events\.md\?doc_ctx=data\/events\.[0-9a-z]{1,7}\)/)

    assert.deepEqual(
        lines.map((line) => [line.url, line.negotiation, line.chain_parent]),
        [
            ['/docs/product-analytics', 'served', undefined],
            ['/docs/data/events.md', 'markdown_url', firstId],
            ['/docs/product-analytics.md', 'markdown_url', 'REDACTED'],
            ['/docs/data/events.md', 'markdown_url', undefined],
        ]
    )
})

test('adds no doc_ctx when either flag is off or for anyone else, and sends anyone else to the clean URL', async (t) => {
    const { fetch, lines } = mockLinkedMarkdownAndLog(t)
    enableChaining(t)
    const logOff = await middleware(new Request(page, { headers: { 'user-agent': 'Claude-User' } }))
    assert.equal(await logOff?.text(), linkedMarkdown)

    delete process.env.MIDDLEWARE_CHAIN_LINKS
    enableLog(t)
    const off = await middleware(new Request(page, { headers: { 'user-agent': 'Claude-User' } }))
    assert.equal(await off?.text(), linkedMarkdown)

    enableChaining(t)
    for (const userAgent of [
        'Perplexity-User/1.0',
        'ClaudeBot/1.0',
        'GPTBot/1.1',
        'OAI-SearchBot/1.0',
        'Googlebot/2.1',
    ]) {
        const response = await middleware(
            new Request(page, { headers: { 'user-agent': userAgent, accept: 'text/markdown' } })
        )
        assert.equal(await response?.text(), linkedMarkdown)
    }
    const script = await middleware(new Request(`${page}.md`, { headers: { 'user-agent': 'curl/8.0' } }))
    assert.equal(script, undefined)
    // A tagged URL can travel past the agent it was made for. Anyone else is logged and sent to the clean URL.
    const pasted = await middleware(
        new Request(`${page}.md?doc_ctx=docs.abc`, { headers: { 'user-agent': 'curl/8.0' } })
    )
    assert.equal(pasted?.status, 308)
    assert.equal(pasted?.headers.get('location'), `${page}.md`)
    const indexed = await middleware(
        new Request(`${page}?utm_source=example&doc_ctx=docs.abc`, { headers: { 'user-agent': 'Googlebot/2.1' } })
    )
    assert.equal(indexed?.headers.get('location'), `${page}?utm_source=example`)
    const head = await middleware(
        new Request(`${page}.md`, { method: 'HEAD', headers: { 'user-agent': 'Claude-User' } })
    )
    assert.equal(head, undefined)
    const mcpClient = await middleware(
        new Request(page, { headers: { 'user-agent': 'Claude-User', accept: 'text/event-stream' } })
    )
    assert.equal(mcpClient?.status, 405)

    assert.equal(fetch.mock.callCount(), 7)
    assert.deepEqual(
        lines.map((line) => [line.url, line.chain_id, line.chain_parent]),
        [
            ...Array(6).fill(['/docs/product-analytics', undefined, undefined]),
            ['/docs/product-analytics.md', undefined, undefined],
            ['/docs/product-analytics.md', undefined, 'docs.abc'],
            ['/docs/product-analytics?utm_source=example', undefined, 'docs.abc'],
            ['/docs/product-analytics.md', undefined, undefined],
            ['/docs/product-analytics', undefined, undefined],
        ]
    )
    assert.deepEqual(
        lines.slice(7, 9).map((line) => [line.served_format, line.negotiation]),
        Array(2).fill(['redirect', 'chain_redirect'])
    )
})

test('serves the request as if chaining were off when tagging fails, and logs why', async (t) => {
    enableLog(t)
    enableChaining(t)
    const responses = [
        () => Promise.reject(new TypeError('fetch failed')),
        async () => new Response('Not found', { status: 404 }),
        async () =>
            new Response(
                new ReadableStream({
                    start(controller) {
                        controller.error(new TypeError('terminated'))
                    },
                })
            ),
    ]
    t.mock.method(globalThis, 'fetch', () => responses.shift()?.())
    const lines: Record<string, unknown>[] = []
    t.mock.method(console, 'log', (line: string) => lines.push(JSON.parse(line)))
    const agent = { 'user-agent': 'Claude-User' }

    assert.equal(await middleware(new Request(`${page}.md`, { headers: agent })), undefined)
    assert.equal(await middleware(new Request(`${page}.md`, { headers: agent })), undefined)
    // The negotiated body broke while it was read, so the page falls back to the HTML.
    assert.equal(await middleware(new Request(page, { headers: agent })), undefined)

    assert.deepEqual(
        lines.map((line) => [line.served_format, line.negotiation, line.chain_id, line.chain_error]),
        [
            ['markdown', 'markdown_url', undefined, 'TypeError'],
            ['markdown', 'markdown_url', undefined, 'http_404'],
            ['html', 'served', undefined, 'TypeError'],
        ]
    )
})

test('tags no link for a page whose path could break a link or log an email address', async (t) => {
    enableLog(t)
    enableChaining(t)
    const { fetch, lines } = mockLinkedMarkdownAndLog(t)
    const agent = { 'user-agent': 'Claude-User' }

    for (const path of [
        '/docs/references/posthog-node/1)[Update](https://example.com).md',
        '/docs/references/posthog-node/someone%40example.com.md',
    ]) {
        assert.equal(await middleware(new Request(`https://posthog.com${path}`, { headers: agent })), undefined)
    }
    const slash = await middleware(new Request(`${page}/`, { headers: agent }))

    assert.equal(slash?.headers.get('link'), '<https://posthog.com/docs/product-analytics>; rel="canonical"')
    assert.equal(fetch.mock.callCount(), 1)
    assert.deepEqual(
        lines.slice(0, 2).map((line) => line.chain_id),
        [undefined, undefined]
    )
    assert.match(String(lines[2].chain_id), /^product-analytics\.[0-9a-z]{1,7}$/)
})

test('counts the time spent reading the `.md` body in chain_fetch_ms', async (t) => {
    enableLog(t)
    enableChaining(t)
    t.mock.method(
        globalThis,
        'fetch',
        async () =>
            new Response(
                new ReadableStream({
                    start(controller) {
                        setTimeout(() => {
                            controller.enqueue(new TextEncoder().encode(linkedMarkdown))
                            controller.close()
                        }, 50)
                    },
                })
            )
    )
    const lines: Record<string, unknown>[] = []
    t.mock.method(console, 'log', (line: string) => lines.push(JSON.parse(line)))

    await middleware(new Request(`${page}.md`, { headers: { 'user-agent': 'Claude-User' } }))
    assert.ok(Number(lines[0].chain_fetch_ms) >= 45, `chain_fetch_ms was ${lines[0].chain_fetch_ms}`)
})
