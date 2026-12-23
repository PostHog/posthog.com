const test = require('node:test')
const assert = require('node:assert/strict')
const {
    analyzeFiles,
    analyzeRedirects,
    analyzeVercelConfig,
    pageUrlsFromTree,
    contentPathToUrl,
    pocketGuidePathsFromSource,
    sampleUrls,
    lostUrls,
    redirectFor,
    addedH1s,
} = require('./check')

test('maps content files to page URLs', () => {
    assert.equal(contentPathToUrl('contents/docs/product-analytics/index.mdx'), '/docs/product-analytics')
    assert.equal(contentPathToUrl('contents/blog/some-post.md'), '/blog/some-post')
})

test('matches Vercel redirect patterns', () => {
    const redirects = [
        { source: '/docs/old:ext(\\.md)?', destination: '/docs/new:ext?' },
        { source: '/tutorials/:path*', destination: '/docs/:path*' },
        { source: '/host-only', destination: '/', has: [{ type: 'host', value: 'example.com' }] },
    ]
    assert.ok(redirectFor(redirects, '/docs/old'))
    assert.ok(redirectFor(redirects, '/tutorials/a/b'))
    assert.equal(redirectFor(redirects, '/docs/other'), undefined)
    assert.equal(redirectFor(redirects, '/host-only'), undefined)
})

test('flags a deleted page only when no redirect covers it', () => {
    const files = [{ filename: 'contents/docs/gone.mdx', status: 'removed', patch: '' }]
    assert.equal(analyzeFiles(files, [])[0].title, 'Page deleted without a redirect')
    assert.equal(analyzeFiles(files, [{ source: '/docs/gone', destination: '/docs/new' }]).length, 0)
})

test('does not flag a move that keeps the same URL', () => {
    const files = [
        {
            filename: 'contents/docs/thing/index.mdx',
            previous_filename: 'contents/docs/thing.mdx',
            status: 'renamed',
            patch: '',
        },
    ]
    assert.equal(analyzeFiles(files, []).length, 0)
})

test('does not flag a removed page when an added file keeps the same URL', () => {
    const files = [
        { filename: 'contents/blog/post.md', status: 'removed', patch: '' },
        { filename: 'contents/blog/post.mdx', status: 'added', patch: '', headContent: '---\ntitle: Post\n---\n' },
    ]
    assert.ok(!analyzeFiles(files, []).some((f) => f.title === 'Page deleted without a redirect'))
})

test('ignores snippets and ordinary content edits', () => {
    const files = [
        { filename: 'contents/docs/_snippets/install.mdx', status: 'removed', patch: '' },
        {
            filename: 'contents/blog/post.md',
            status: 'modified',
            patch: '@@ -5,1 +5,1 @@\n-Old sentence.\n+New sentence.',
            headContent: '---\ntitle: Post\n---\nNew sentence.',
        },
    ]
    assert.equal(analyzeFiles(files, []).length, 0)
})

test('ignores noindex on a new page', () => {
    const files = [{ filename: 'src/pages/r/ad.tsx', status: 'added', patch: '@@\n+<SEO noindex />' }]
    assert.equal(analyzeFiles(files, []).length, 0)
})

test('flags noindex, removed titles, and a second H1', () => {
    const files = [
        {
            filename: 'src/templates/Doc.tsx',
            status: 'modified',
            patch: '@@\n+<meta name="robots" content="noindex" />',
        },
        {
            filename: 'contents/docs/page.mdx',
            status: 'modified',
            patch: '@@\n-title: Page\n+title: \n+# Another heading\n+```\n+# a shell comment\n+```',
            headContent: '---\ntitle:\n---\n# Another heading',
        },
    ]
    const titles = analyzeFiles(files, []).map((f) => f.title)
    assert.ok(titles.includes('noindex or X-Robots-Tag added'))
    assert.ok(titles.includes('Page title removed'))
    assert.ok(titles.includes('Second H1 on the page'))
    assert.deepEqual(addedH1s(files[1].patch, files[1].headContent), ['# Another heading'])
    assert.deepEqual(addedH1s('@@\n+# or', '---\ntitle: T\n---\n```bash\nnpm i x\n# or\nbun add x\n```'), [])
})

test('flags new redirect chains, temporary redirects, and removed redirects', () => {
    const base = [
        { source: '/a', destination: '/b' },
        { source: '/old', destination: '/new' },
    ]
    const head = [
        { source: '/a', destination: '/b' },
        { source: '/b', destination: '/c' },
        { source: '/x', destination: '/a' },
        { source: '/temp', destination: '/c', statusCode: 302 },
    ]
    const titles = analyzeRedirects(base, head).map((f) => f.title)
    assert.ok(titles.includes('Redirect chain'))
    assert.ok(titles.includes('Temporary redirect'))
    assert.ok(titles.includes('1 redirect removed'))
})

test('flags redirects and links to pages that do not exist', () => {
    const pageUrls = new Set(['/docs/real', '/docs/new'])
    const redirects = [{ source: '/docs/moved', destination: '/docs/new' }]
    const titles = analyzeRedirects([], [{ source: '/docs/gone', destination: '/docs/nowhere' }], pageUrls).map(
        (f) => f.title
    )
    assert.ok(titles.includes('Redirect points to a missing page'))

    const files = [
        {
            filename: 'contents/docs/real.mdx',
            status: 'modified',
            patch: '@@\n+See [a](/docs/nowhere), [b](/docs/moved), [c](/docs/real#x), and [d](/docs/api/foo).',
        },
    ]
    const found = analyzeFiles(files, redirects, { pageUrls }).map((f) => f.title)
    assert.deepEqual(found.sort(), ['1 link through a redirect', '1 link to missing pages'])
})

test('flags title changes and site-wide URL settings', () => {
    const files = [
        {
            filename: 'contents/blog/post.md',
            status: 'modified',
            patch: '@@\n-title: Best analytics tools\n+title: Our favorite tools',
        },
    ]
    assert.deepEqual(
        analyzeFiles(files, []).map((f) => f.title),
        ['Page title changed']
    )
    assert.deepEqual(
        analyzeVercelConfig({ redirects: [] }, { redirects: [], trailingSlash: true }).map((f) => f.severity),
        ['blocker']
    )
})

test('ignores known false alarms', () => {
    const base = [{ source: '/docs/old', destination: '/docs/a' }]
    const head = [{ source: '/docs/old', destination: '/docs/b' }]
    assert.equal(analyzeRedirects(base, head).filter((f) => f.title.includes('removed')).length, 0)
    const replacedByPage = analyzeRedirects(
        [{ source: '/mcp-analytics', destination: '/docs/mcp-analytics' }],
        [],
        new Set(['/mcp-analytics'])
    )
    assert.equal(replacedByPage.length, 0)
    const widened = analyzeRedirects(
        [{ source: '/slack-app', destination: '/slack' }],
        [{ source: '/slack-app:ext(\\.md)?', destination: '/slack:ext?' }]
    )
    assert.equal(widened.filter((f) => f.title.includes('removed')).length, 0)
    const widenedPattern = analyzeRedirects(
        [{ source: '/docs/libraries/:sdk(node|go)/:major(\\d+):ext(\\.md)?', destination: '/docs/libraries/:sdk' }],
        [{ source: '/docs/libraries/:sdk(node|go|rust)/:major(\\d+):ext(\\.md)?', destination: '/docs/libraries/:sdk' }]
    )
    assert.equal(widenedPattern.filter((f) => f.title.includes('removed')).length, 0)
    const narrowedPattern = analyzeRedirects(
        [{ source: '/docs/libraries/:sdk(node|go)/:major(\\d+)', destination: '/docs/libraries/:sdk' }],
        [{ source: '/docs/libraries/:sdk(node)/:major(\\d+)', destination: '/docs/libraries/:sdk' }]
    )
    assert.equal(narrowedPattern.filter((f) => f.title.includes('removed')).length, 1)
    const matcherOnly = analyzeFiles(
        [
            {
                filename: 'middleware.ts',
                status: 'modified',
                patch: "@@\n         '/scale',\n+        '/slack',\n     ],",
            },
        ],
        []
    )
    assert.deepEqual(
        matcherOnly.map((f) => f.severity),
        ['minor']
    )

    const pageUrls = new Set(['/docs/real'])
    const files = [
        { filename: 'contents/teams/agents/objectives.mdx', status: 'removed', patch: '' },
        {
            filename: 'contents/docs/real.mdx',
            status: 'modified',
            patch: '@@\n-Old [x](/docs/gone) text.\n+New [x](/docs/gone) text.\n+See [y](/docs/data-pipelines/destinations/foo).\n+User-Agent: curl',
        },
    ]
    assert.deepEqual(analyzeFiles(files, [], { pageUrls }), [])
})

test('flags site-wide head tags, sitemap, and Markdown serving as blockers', () => {
    const files = [
        { filename: 'src/components/seo.tsx', status: 'modified', patch: '@@\n+const a = 1' },
        { filename: 'middleware.ts', status: 'modified', patch: '@@\n+const a = 1' },
        { filename: 'gatsby-config.js', status: 'modified', patch: '@@\n+  excludes: []' },
    ]
    assert.deepEqual(
        analyzeFiles(files, []).map((f) => f.severity),
        ['blocker', 'blocker', 'blocker']
    )
})

test('maps pocket guide sources to their public paths and skips SKILL.md files', () => {
    const pocketGuides = pocketGuidePathsFromSource(`
export const POCKET_GUIDE_VOLUMES: PocketGuideVolume[] = [
    { id: 'self-driving', learnHub: { pages: ['a'] }, learnPath: '/docs/self-driving/pocket-guide' },
    { id: 'error-tracking', title: 'Error tracking' },
]`)
    assert.deepEqual(pocketGuides, {
        'self-driving': '/docs/self-driving/pocket-guide',
        'error-tracking': '/pocket-guides/error-tracking',
    })
    const pageUrls = pageUrlsFromTree(
        [
            { type: 'blob', path: 'contents/learn/self-driving/pocket-guide/scout/index.mdx' },
            { type: 'blob', path: 'contents/learn/self-driving/pocket-guide/scout/SKILL.md' },
        ],
        pocketGuides
    )
    assert.deepEqual([...pageUrls], ['/docs/self-driving/pocket-guide/scout'])
    const files = [
        {
            filename: 'contents/learn/error-tracking/pocket-guide/hosts/index.mdx',
            status: 'added',
            patch: '@@\n+  href: /docs/self-driving/pocket-guide/scout\n+[x](/docs/self-driving/pocket-guide/scout)',
            headContent: '---\ntitle: Hosts\n---\n',
        },
        { filename: 'contents/learn/error-tracking/pocket-guide/hosts/SKILL.md', status: 'added', patch: '' },
    ]
    assert.deepEqual(analyzeFiles(files, [], { pageUrls, pocketGuides }), [])
})

test('samples the URLs of a redirect source', () => {
    assert.deepEqual(sampleUrls('/a'), ['/a'])
    assert.deepEqual(sampleUrls('/a/:sdk(node|go)/:major(\\d+):ext(\\.md)?'), [
        '/a/node/1.md',
        '/a/node/1',
        '/a/go/1.md',
        '/a/go/1',
    ])
    assert.deepEqual(sampleUrls('/a/:path*'), ['/a/sample/sub', '/a'])
    assert.deepEqual(sampleUrls('/a/(.*)'), [])
})

test('asks the preview about deleted pages and removed redirects that nothing else serves', () => {
    const files = [
        { filename: 'contents/docs/libraries/react-native/index.mdx', status: 'removed', patch: '' },
        { filename: 'contents/docs/kept.mdx', status: 'removed', patch: '' },
    ]
    const baseRedirects = [
        { source: '/old/:sdk(node|go)', destination: '/new/:sdk' },
        { source: '/gone', destination: '/docs/kept' },
    ]
    const headRedirects = [{ source: '/old/:sdk(node)', destination: '/new/:sdk' }]
    assert.deepEqual(lostUrls(files, baseRedirects, headRedirects, new Set(['/docs/kept'])), [
        '/docs/libraries/react-native',
        '/old/go',
        '/gone',
    ])

    // A page that the preview serves, such as an SDK reference from Strapi, is not deleted.
    const pageUrls = new Set(['/docs/libraries/react-native'])
    assert.deepEqual(analyzeFiles(files.slice(0, 1), [], { pageUrls }), [])
})
