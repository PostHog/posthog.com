/**
 * Sidebar section matching, against a small fixture and against the real docs nav.
 *
 * Run: pnpm test:navs
 */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { describe, test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { getActiveMenuSection } from './activeMenu.ts'
import type { MenuNode } from './activeMenu.ts'
import { docsMenu } from './index.js'

interface NamedNode extends MenuNode {
    name: string
    children?: NamedNode[]
}

const docsSections = docsMenu.children as NamedNode[]

const sectionFor = (url: string): string | undefined => getActiveMenuSection<NamedNode>(docsSections, url)?.name

/** Every URL in the tree, with the querystring removed. */
const collectURLs = (items: NamedNode[] | undefined, found: Set<string> = new Set()): Set<string> => {
    for (const item of items ?? []) {
        if (item.url) {
            found.add(item.url.split('?')[0])
        }
        collectURLs(item.children, found)
    }
    return found
}

describe('getActiveMenuSection', () => {
    const sections: NamedNode[] = [
        {
            name: 'First',
            url: '/docs/first',
            children: [
                { name: 'Home', url: '/docs/first' },
                { name: 'A link to Second', url: '/docs/second' },
            ],
        },
        {
            name: 'Second',
            url: '/docs/second',
            children: [{ name: 'Pricing', url: '/docs/second/pricing' }],
        },
        { name: 'Third', url: '/docs/third' },
    ]

    test('the first section that lists a URL wins', () => {
        assert.equal(getActiveMenuSection(sections, '/docs/first')?.name, 'First')
        assert.equal(getActiveMenuSection(sections, '/docs/second')?.name, 'First')
        assert.equal(getActiveMenuSection(sections, '/docs/second/pricing')?.name, 'Second')
    })

    test('a section that only owns a URL, with no sidebar to show, is the last resort', () => {
        assert.equal(getActiveMenuSection(sections, '/docs/third')?.name, 'Third')
    })

    test('an unknown URL resolves to no section', () => {
        assert.equal(getActiveMenuSection(sections, '/docs/nowhere'), undefined)
    })
})

describe('the real docs nav', () => {
    test('the Python reference pages use the Python sidebar', () => {
        const expected = sectionFor('/docs/libraries/python')
        assert.ok(expected)
        for (const path of [
            '/docs/libraries/python',
            '/docs/libraries/python/7.x.x',
            '/docs/libraries/python/8.x.x',
            '/docs/libraries/python/migration',
        ]) {
            assert.equal(sectionFor(path), expected)
        }
    })

    test('the other SDK reference pages use their SDK sidebar', () => {
        const pages = {
            js: ['usage', 'config', 'security', 'persistence', '1.x.x'],
            go: ['1.x.x', '2.x.x', 'migration'],
            rust: ['0.x.x', '1.x.x', 'migration'],
            ios: ['3.x.x', '4.x.x', 'migration'],
            android: ['3.x.x', '4.x.x', 'migration'],
            flutter: ['5.x.x', '6.x.x', 'migration'],
            node: ['5.x.x', '6.x.x', 'migration'],
            'react-native': ['4.x.x', '5.x.x', 'migration'],
        }
        for (const [sdk, names] of Object.entries(pages)) {
            const expected = sectionFor(`/docs/libraries/${sdk}`)
            assert.ok(expected)
            for (const suffix of ['', ...names.map((name) => `/${name}`)]) {
                assert.equal(sectionFor(`/docs/libraries/${sdk}${suffix}`), expected)
            }
        }
    })

    // Self-driving is the single home for its products (Slack, MCP, CLI, Web) — the
    // standalone sections for those products are flat drop-down links with no sidebar of their own.
    test('product pages always use the Self-driving sidebar', () => {
        assert.equal(sectionFor('/docs/slack'), 'Self-driving')
        assert.equal(sectionFor('/docs/slack/setup'), 'Self-driving')
        assert.equal(sectionFor('/docs/model-context-protocol'), 'Self-driving')
        assert.equal(sectionFor('/docs/model-context-protocol/tools'), 'Self-driving')
        assert.equal(sectionFor('/docs/cli'), 'Self-driving')
        assert.equal(sectionFor('/docs/cli/migrating'), 'Self-driving')
        assert.equal(sectionFor('/docs/self-driving/web'), 'Self-driving')
    })

    test('Self-driving pages use the Self-driving sidebar', () => {
        assert.equal(sectionFor('/docs/self-driving'), 'Self-driving')
        assert.equal(sectionFor('/docs/self-driving/pricing'), 'Self-driving')
    })

    // The AI Observability menu links to this page too. Its entry adds a hash, so it doesn't take the page over.
    test('the AI Observability link page uses the Distributed tracing sidebar', () => {
        assert.equal(sectionFor('/docs/distributed-tracing/link-ai-observability'), 'Distributed tracing')
    })

    test('every docs URL resolves to a section that lists it', () => {
        const urls = collectURLs(docsSections)
        assert.ok(urls.size > 500, `expected the docs nav to hold hundreds of URLs, got ${urls.size}`)

        for (const url of urls) {
            const section = getActiveMenuSection<NamedNode>(docsSections, url)
            assert.ok(section, `${url} resolves to no section`)
            const listed = section.url?.split('?')[0] === url || collectURLs(section.children).has(url)
            assert.ok(listed, `${url} resolves to "${section.name}", which does not list it`)
        }
    })

    test('every docs URL listed in a sidebar resolves to a section with a sidebar to render', () => {
        const inSomeSidebar = new Set<string>()
        for (const section of docsSections) {
            collectURLs(section.children, inSomeSidebar)
        }

        for (const url of collectURLs(docsSections)) {
            const section = getActiveMenuSection<NamedNode>(docsSections, url)
            if (inSomeSidebar.has(url)) {
                assert.ok(section?.children?.length, `${url} resolves to "${section?.name}", which has no children`)
            }
        }
    })

    test('every Distributed tracing MDX page resolves to the Distributed tracing sidebar', () => {
        const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
        const tracingRoot = path.join(repoRoot, 'contents/docs/distributed-tracing')

        const walkMdx = (dir: string): string[] => {
            const found: string[] = []
            for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
                if (entry.name.startsWith('_')) continue
                const full = path.join(dir, entry.name)
                if (entry.isDirectory()) {
                    found.push(...walkMdx(full))
                } else if (entry.name.endsWith('.mdx')) {
                    found.push(full)
                }
            }
            return found
        }

        const files = walkMdx(tracingRoot)
        assert.ok(files.length >= 18, `expected Distributed tracing MDX pages, got ${files.length}`)

        for (const file of files) {
            const rel = path
                .relative(path.join(repoRoot, 'contents'), file)
                .replace(/\\/g, '/')
                .replace(/(\/index)?\.mdx$/, '')
            const url = `/${rel}`
            assert.equal(
                sectionFor(url),
                'Distributed tracing',
                `${url} is missing from the Distributed tracing sidebar`
            )
        }

        const urls = collectURLs(docsSections)
        assert.equal(urls.has('/docs/distributed-tracing/surfaces/web-app'), false)
        assert.equal(urls.has('/docs/distributed-tracing/surfaces/mcp'), false)

        const tracingSection = docsSections.find((s) => s.name === 'Distributed tracing')
        assert.ok(tracingSection?.children)

        const installItem = tracingSection.children.find((item) => item.name === 'Install tracing')
        assert.equal(installItem?.url, '/docs/distributed-tracing/installation')
        assert.equal(installItem?.children?.[0]?.name, 'Overview')

        for (const sectionName of ['Concepts', 'Use cases', 'Reference']) {
            assert.ok(
                tracingSection.children.some((item) => item.name === sectionName && !item.url),
                `expected Distributed tracing sidebar section "${sectionName}"`
            )
        }

        for (const entryName of [
            'Linking to other data',
            'Data schema',
            'Data retention',
            'Correlate across PostHog',
        ]) {
            assert.ok(
                tracingSection.children.some((item) => item.name === entryName && item.url),
                `expected Distributed tracing sidebar entry "${entryName}"`
            )
        }
    })
})
