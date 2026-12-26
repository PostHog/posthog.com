import assert from 'node:assert/strict'
import test, { type TestContext } from 'node:test'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { runInNewContext } from 'node:vm'
import { fileURLToPath } from 'node:url'

import {
    captureLearnLinkClick,
    handOffToTwig,
    isReaderWindowActive,
    learnLinkDestination,
    learnShareUrl,
    twigLearnUrl,
    useLearnSearchTracking,
} from './learnTracking.ts'

const requireDependency = createRequire(import.meta.url)
const React = requireDependency('react')
const { act } = React
const { createRoot } = requireDependency('react-dom/client')
const { JSDOM } = requireDependency('jsdom')
const ts = requireDependency('typescript')
const twigUrl = 'https://twig.example'

function browser(t: TestContext) {
    const dom = new JSDOM('<div id="root"></div>', { url: 'https://posthog.example', pretendToBeVisual: true })
    const descriptors = new Map(
        ['window', 'document', 'IntersectionObserver', 'IS_REACT_ACT_ENVIRONMENT'].map((key) => [
            key,
            Object.getOwnPropertyDescriptor(globalThis, key),
        ])
    )
    Object.assign(globalThis, { window: dom.window, document: dom.window.document, IS_REACT_ACT_ENVIRONMENT: true })
    const root = createRoot(dom.window.document.getElementById('root'))
    t.after(() => {
        act(() => root.unmount())
        dom.window.close()
        for (const [key, descriptor] of descriptors) {
            if (descriptor) Object.defineProperty(globalThis, key, descriptor)
            else Reflect.deleteProperty(globalThis, key)
        }
    })
    return { window: dom.window, root }
}

// Run the actual TSX with unrelated Gatsby and design-system dependencies stubbed.
function component(file: string, window: Window, dependencies: Record<string, unknown>) {
    const source = ts.transpileModule(readFileSync(new URL(file, import.meta.url), 'utf8'), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.React, esModuleInterop: true },
    }).outputText
    const exports = { default: undefined }
    runInNewContext(source, {
        exports,
        window,
        document: window.document,
        IntersectionObserver: window.IntersectionObserver,
        require: (name: string) => {
            if (name === 'react') return React
            if (name === './learnTracking' || name === '../learnTracking')
                return { twigLearnUrl, isReaderWindowActive, handOffToTwig }
            assert.ok(name in dependencies, `Unexpected dependency: ${name}`)
            return dependencies[name]
        },
    })
    return exports.default
}

function sdk(optedOut = false) {
    return {
        capture: () => undefined,
        createPersonProfile: () => undefined,
        has_opted_out_capturing: () => optedOut,
        get_distinct_id: () => 'visitor',
        get_session_id: () => 'session',
    }
}

test('Gatsby resolves the extensionless Learn tracking import to TypeScript', async (t) => {
    const requireGatsby = createRequire(requireDependency.resolve('gatsby/package.json'))
    const mdxOptions = requireDependency('../../../gatsby-config.js').plugins.find(
        (plugin: { resolve?: string }) => plugin.resolve === 'gatsby-plugin-mdx'
    ).options
    const mdxExtensions = requireDependency('gatsby-plugin-mdx/gatsby-node').resolvableExtensions({}, mdxOptions)
    const tsExtensions = requireGatsby('gatsby-plugin-typescript/gatsby-node').resolvableExtensions()
    // Gatsby registers MDX before its built-in TypeScript plugin; same-basename notes must not shadow code.
    const compiler = requireDependency('webpack')({
        mode: 'none',
        resolve: { extensions: [...mdxExtensions, ...tsExtensions] },
    })
    t.after(() => new Promise<void>((resolve) => compiler.close(resolve)))
    const resolved = await new Promise<string>((resolve, reject) => {
        compiler.resolverFactory
            .get('normal')
            .resolve(
                {},
                fileURLToPath(new URL('.', import.meta.url)),
                './learnTracking',
                {},
                (error: Error | null, result: string) => (error ? reject(error) : resolve(result))
            )
    })
    assert.equal(resolved, fileURLToPath(new URL('./learnTracking.ts', import.meta.url)))
})

test('an opted-out visitor reaches Twig without an identity handoff', (t) => {
    browser(t).window.localStorage.setItem('cookie_consent', 'yes')
    const url = twigLearnUrl(
        {
            has_opted_out_capturing: () => true,
            get_distinct_id: () => {
                throw new Error('Opted-out identity must not be read')
            },
        },
        twigUrl
    )
    assert.equal(url, twigUrl)
})

test('a missing opt-out check or visitor ID cannot start a handoff', (t) => {
    browser(t).window.localStorage.setItem('cookie_consent', 'yes')
    assert.equal(twigLearnUrl({ get_distinct_id: () => 'visitor' }, twigUrl), twigUrl)
    assert.equal(twigLearnUrl({ has_opted_out_capturing: () => false }, twigUrl), twigUrl)
})

test('a consenting visitor carries their website visitor and session IDs to Twig', (t) => {
    browser(t).window.localStorage.setItem('cookie_consent', 'yes')
    const url = new URL(
        twigLearnUrl(
            {
                has_opted_out_capturing: () => false,
                get_distinct_id: () => 'visitor',
                get_session_id: () => 'session',
            },
            twigUrl
        )
    )
    assert.deepEqual(Object.fromEntries(new URLSearchParams(url.hash.slice(1))), {
        learn_source: 'product-analytics',
        distinct_id: 'visitor',
        session_id: 'session',
    })
})

test('a chapter pauses while its reader is behind another window or minimized', () => {
    const reader = { key: 'reader', zIndex: 1, minimized: false }
    const other = { key: 'other', zIndex: 2, minimized: false }
    assert.equal(isReaderWindowActive([reader, other], reader.key), false)
    assert.equal(isReaderWindowActive([reader, { ...other, minimized: true }], reader.key), true)
    assert.equal(isReaderWindowActive([{ ...reader, minimized: true }, other], reader.key), false)
    assert.equal(isReaderWindowActive([reader, other], other.key), true)
})

test('a Learn link destination drops the fragment, the Learn sidebar query, and profile IDs', () => {
    const origin = 'https://posthog.example'
    assert.equal(learnLinkDestination('/startups?sidenav=learn', origin), '/startups')
    assert.equal(learnLinkDestination('/community/profiles/123?sidenav=learn', origin), '/community/profiles/:id')
    assert.equal(
        learnLinkDestination('https://twig.example/#learn_source=learn_home&distinct_id=visitor', origin),
        'twig.example/'
    )
    assert.equal(learnLinkDestination('https://www.youtube.com/watch?v=abc', origin), 'www.youtube.com/watch?v=abc')
    assert.equal(learnLinkDestination('mailto:someone@posthog.example', origin), 'mailto')
})

test('a Learn share URL names the shared item and holds no visitor ID', () => {
    assert.equal(
        learnShareUrl('/learn/videos/aio-traces', 'https://posthog.example', 'aio-traces'),
        'https://posthog.example/learn/videos/aio-traces?utm_source=learn_share&utm_medium=share&utm_content=aio-traces'
    )
})

test('a link click sends its nearest area, and clicks outside a link or outside the surface send nothing', (t) => {
    const { window } = browser(t)
    const captures: unknown[][] = []
    window.posthog = { capture: (...args: unknown[]) => captures.push(args) }
    window.document.body.innerHTML = `
        <div id="surface">
            <a id="plain" href="/learn/forum">Forum</a>
            <div data-learn-area="corkboard"><a href="/startups?sidenav=learn"><span id="nested">Coupon</span></a></div>
            <button id="button">Play</button>
        </div>
        <a id="outside" href="/pricing">Pricing</a>`
    const surface = window.document.getElementById('surface') as HTMLElement
    const click = (id: string) =>
        captureLearnLinkClick({ target: window.document.getElementById(id), currentTarget: surface }, 'home')
    click('plain')
    click('nested')
    click('button')
    click('outside')
    assert.deepEqual(JSON.parse(JSON.stringify(captures)), [
        ['learn_link_clicked', { area: 'home', destination: '/learn/forum' }],
        ['learn_link_clicked', { area: 'corkboard', destination: '/startups' }],
    ])
})

test('a Learn search sends its length and result count once, never its text', async (t) => {
    const { window, root } = browser(t)
    const captures: unknown[][] = []
    window.posthog = { capture: (...args: unknown[]) => captures.push(args) }
    const Search = ({ query }: { query: string }) => {
        useLearnSearchTracking('prompt_library', query, 2)
        return null
    }
    const query = ' Someone@Example.com flags '
    act(() => root.render(React.createElement(Search, { query })))
    await new Promise((resolve) => setTimeout(resolve, 1100))
    act(() => root.render(React.createElement(Search, { query: query.toUpperCase() })))
    await new Promise((resolve) => setTimeout(resolve, 1100))
    assert.deepEqual(JSON.parse(JSON.stringify(captures)), [
        ['learn_search_used', { surface: 'prompt_library', query_length: query.trim().length, results: 2 }],
    ])
})

for (const consent of [null, 'no', 'undecided', 'unexpected']) {
    test(`cookie consent ${consent} prevents reading or handing off identity`, (t) => {
        const { window } = browser(t)
        if (consent !== null) window.localStorage.setItem('cookie_consent', consent)
        const analytics = sdk()
        analytics.get_distinct_id = () => {
            throw new Error('Identity must not be read without consent')
        }
        assert.equal(twigLearnUrl(analytics, twigUrl), twigUrl)
    })
}

for (const consent of ['yes', 'acknowledged']) {
    test(`cookie consent ${consent} permits a handoff unless the SDK opted out`, (t) => {
        browser(t).window.localStorage.setItem('cookie_consent', consent)
        assert.match(
            twigLearnUrl(sdk(), twigUrl),
            /#learn_source=product-analytics&distinct_id=visitor&session_id=session$/
        )
        assert.equal(twigLearnUrl(sdk(true), twigUrl), twigUrl)
        assert.equal(twigLearnUrl(undefined, twigUrl), twigUrl)
        assert.equal(twigLearnUrl({ ...sdk(), get_session_id: undefined }, twigUrl).includes('session_id'), false)
    })
}

test('unavailable consent storage uses the plain Twig URL', (t) => {
    const { window } = browser(t)
    Object.defineProperty(window, 'localStorage', {
        get() {
            throw new Error('Storage is blocked')
        },
    })
    assert.equal(twigLearnUrl(sdk(), twigUrl), twigUrl)
})

test('server rendering cannot start an identity handoff', () => {
    assert.equal(twigLearnUrl(sdk(), twigUrl), twigUrl)
})

test('a snippet cannot confirm the SDK opt-out state', (t) => {
    browser(t).window.localStorage.setItem('cookie_consent', 'yes')
    assert.equal(twigLearnUrl({ ...sdk(), has_opted_out_capturing: () => undefined }, twigUrl), twigUrl)
})

test('Twig clicks use current consent and SDK, and create profiles only for a handoff', (t) => {
    const { window, root } = browser(t)
    const snippetCalls: string[] = []
    window.posthog = { capture: () => snippetCalls.push('capture') }
    const Button = ({ children, to, onClick }: { children: React.ReactNode; to?: string; onClick: () => void }) =>
        React.createElement(to ? 'a' : 'button', { href: to, onClick }, children)
    // Every Learn overview shares LearnLanding, which owns the Explore Twig handoff.
    const Landing = component('./LearnLanding.tsx', window, {
        '@posthog/brand/hoggies': { HedgehogEinstein: () => null, HedgehogRobot: () => null },
        '@posthog/icons': {
            IconBook: () => null,
            IconPlay: () => null,
            IconTerminal: () => null,
            IconVideoCamera: () => null,
        },
        'components/OSButton': Button,
        'components/Products/ReaderViewProduct': { PRODUCT_SURFACE_H1: '' },
        '../../constants': { TWIG_URL: twigUrl },
        '../../constants/pocketGuides': { volumeById: () => undefined },
        '../../hooks/usePocketGuideCounts': () => ({}),
        '../../hooks/usePostHog': () => window.posthog,
        './PocketGuides/Cover': () => null,
        './LearnTV/VideoCard': () => null,
        './LearnTV/videos': { LEARN_VIDEOS: [] },
        './PocketGuides/bookOpening': { openPocketGuide: () => undefined },
        './PocketGuides/bookModel': { learnChapterPath: (base: string) => base, useBookPages: () => [] },
    })
    act(() =>
        root.render(
            React.createElement(Landing, {
                productName: 'Product Analytics',
                description: '',
                storyUrl: '/story',
                learnUrl: '/learn/product-analytics',
                volumeId: 'product-analytics',
                playground: { figure: null },
            })
        )
    )
    const link = [...window.document.querySelectorAll('a')].find((element) => element.textContent === 'Explore Twig')
    assert.ok(link)
    assert.equal(link.href, twigUrl + '/')
    const profiles: string[] = []
    const opened: string[] = []
    window.open = (url: string) => opened.push(url)
    window.posthog = { ...sdk(), createPersonProfile: () => profiles.push('profile') }
    const click = () => {
        const event = new window.MouseEvent('click', { bubbles: true, cancelable: true })
        act(() => link.dispatchEvent(event))
        return event.defaultPrevented
    }
    for (const consent of [null, 'no', 'yes', 'acknowledged']) {
        if (consent === null) window.localStorage.removeItem('cookie_consent')
        else window.localStorage.setItem('cookie_consent', consent)
        const accepted = consent === 'yes' || consent === 'acknowledged'
        assert.equal(click(), accepted)
        assert.equal(profiles.length, accepted ? opened.length : 0)
    }
    assert.equal(profiles.length, 2)
    assert.equal(opened.length, 2)
    assert.ok(opened.every((url) => new URLSearchParams(new URL(url).hash.slice(1)).get('distinct_id') === 'visitor'))
    window.posthog = { ...sdk(true), createPersonProfile: () => assert.fail('Opt-out must not create a profile') }
    assert.equal(click(), false)
    assert.equal(opened.length, 2)
    assert.equal(link.href, twigUrl + '/')
})

for (const initiallyAvailable of [false, true]) {
    test(`chapter engagement uses a late-loaded SDK (${
        initiallyAvailable ? 'snippet' : 'absent'
    } at mount) once`, (t) => {
        const { window, root } = browser(t)
        const snippetCalls: unknown[] = []
        const chaptersMarkedRead: unknown[][] = []
        window.posthog = initiallyAvailable ? { capture: (...args: unknown[]) => snippetCalls.push(args) } : undefined
        type Intersection = { target: Element; isIntersecting: boolean }
        let intersect: (entries: Intersection[]) => void = () => assert.fail('The chapter observer must mount')
        let observed: Element[] = []
        const show = (sentinel: 'halfway' | 'end') =>
            intersect([{ target: observed[sentinel === 'halfway' ? 0 : 1], isIntersecting: true }])
        let disconnected = false
        window.IntersectionObserver = class {
            constructor(callback: typeof intersect) {
                intersect = callback
                observed = []
            }
            observe(target: Element) {
                assert.ok(target.isConnected)
                observed.push(target)
            }
            disconnect() {
                disconnected = true
            }
        }
        const timers = new Set<() => void>()
        window.setInterval = (callback: () => void) => {
            timers.add(callback)
            return callback
        }
        window.clearInterval = (callback: () => void) => timers.delete(callback)
        const passthrough = ({ children }: { children: React.ReactNode }) => children
        const windows = [{ key: 'reader', zIndex: 1, minimized: false }]
        const Surface = component('./PocketGuides/LearnSurface.tsx', window, {
            '@mdx-js/react': { MDXProvider: passthrough },
            gatsby: {
                graphql: () => '',
                useStaticQuery: () => ({ pages: { nodes: [{ body: 'chapter', fields: { slug: '/chapter' } }] } }),
            },
            'gatsby-plugin-mdx': { MDXRenderer: passthrough },
            'lucide-react': { BookOpen: () => null, Check: () => null },
            'components/Link': passthrough,
            'components/OSButton': passthrough,
            '../../../hooks/usePocketGuideCounts': () => ({}),
            './Cover': () => null,
            './bookOpening': { openPocketGuide: () => undefined },
            './chapterProgress': {
                useMarkChapterRead:
                    () =>
                    (...args: unknown[]) =>
                        chaptersMarkedRead.push(args),
                useReadChapterSlugs: () => new Set(),
            },
            './bookContext': { useEntry: () => ({}) },
            '../../../context/App': { useAppWindows: () => ({ windows }) },
            '../../../constants/pocketGuides': {
                pocketGuideDestination: (url: string) => url,
                volumeById: () => undefined,
            },
            '../../../context/Window': { useWindow: () => ({ appWindow: { key: 'reader' } }) },
            'hooks/usePostHog': () => window.posthog,
            './bookComponents': { EntryProvider: passthrough, bookMdxComponents: {} },
            './bookModel': {
                useBookPages: () => [{ url: '/chapter', isFrontMatter: false }],
                learnChapterSlug: () => '101',
                learnChapterPath: (base: string) => base,
                normalizeUrl: (url: string) => url,
            },
        })
        act(() =>
            root.render(
                React.createElement(Surface, { volumeId: 'product-analytics', chapter: '101', basePath: '/learn' })
            )
        )
        const tick = (seconds: number) => {
            for (let second = 0; second < seconds; second++) {
                for (const callback of [...timers]) callback()
            }
        }
        tick(initiallyAvailable ? 9 : 11)
        assert.equal(chaptersMarkedRead.length, 0)
        show('halfway')
        assert.deepEqual(chaptersMarkedRead, [['product-analytics', '101']])
        show('end')
        const captures: unknown[][] = []
        window.posthog = { capture: (...args: unknown[]) => captures.push(args) }
        assert.equal(captures.length, 0)
        tick(1)
        act(() =>
            root.render(
                React.createElement(Surface, { volumeId: 'product-analytics', chapter: '101', basePath: '/learn' })
            )
        )
        tick(10)
        show('end')
        assert.equal(captures.length, 1)
        assert.equal(captures[0][0], 'learn_chapter_engaged')
        assert.deepEqual(JSON.parse(JSON.stringify(captures[0][1])), {
            volume: 'product-analytics',
            chapter: '101',
            threshold: '10_visible_seconds_and_end_reached',
        })
        assert.deepEqual(chaptersMarkedRead, [['product-analytics', '101']])
        assert.deepEqual(snippetCalls, [])
        assert.equal(timers.size, 0)
        act(() => root.unmount())
        assert.equal(disconnected, true)
    })
}

test('a Learn video counts each played second once, not seeks, and sends each milestone once', async () => {
    const { addVideoPosition, newVideoWatch } = await import('./LearnTV/videoTracking.ts')
    const watch = newVideoWatch()
    const play = (from: number, to: number) => {
        const reached: number[] = []
        for (let t = from; t <= to; t += 0.25) reached.push(...addVideoPosition(watch, t, 100, true))
        return reached
    }
    const seek = (to: number) => addVideoPosition(watch, to, 100, false)
    assert.deepEqual(addVideoPosition(watch, 0, 0, true), [])
    // A small seek while paused is not playback.
    assert.deepEqual(seek(1), [])
    assert.deepEqual(seek(0), [])
    assert.deepEqual(play(0.25, 30), [0, 25])
    // Replaying the same part adds nothing.
    for (let i = 0; i < 3; i++) {
        assert.deepEqual(seek(0), [])
        assert.deepEqual(play(0.25, 30), [])
    }
    // A jump to the end, then a jump back, adds no watched time.
    assert.deepEqual(seek(99), [])
    assert.deepEqual(seek(30), [])
    assert.deepEqual(play(30.25, 96), [50, 75, 100])
    // Watching again sends nothing new.
    assert.deepEqual(play(0, 100), [])
})
