// Flags pull request changes that can hurt how search engines and AI agents find, index, or cite
// posthog.com pages, and posts one comment per PR asking for an SEO/AEO review.
//
// It reads the PR diff through the GitHub API only. It never checks out or runs PR code, which keeps
// it safe under `pull_request_target`.

const COMMENT_MARKER = '<!-- seo-aeo-pr-check -->'
const IMAGE_PATH = '.github/assets/seo-aeo-danger.png'

const PAGE_EXTENSIONS = /\.mdx?$/
const HEAD_TAG_PATTERN =
    /<Helmet|<SEO\b|<title|name=["']description["']|property=["']og:|name=["']twitter:|application\/ld\+json|rel=["']canonical["']/
const ROBOTS_RULE_PATTERN = /^\s*(user-agent|disallow|allow)\s*:/i
const BOT_PATTERN =
    /user-?agent|isbot|GPTBot|ChatGPT-User|OAI-SearchBot|ClaudeBot|Claude-User|PerplexityBot|Googlebot|Google-Extended|Bingbot|CCBot/i
const CLIENT_ONLY_PATTERN =
    /typeof window\s*===?\s*['"]undefined['"]|ssr:\s*false|loadable\(|React\.lazy|<ClientOnly|<NoSSR|useHydrated/
const EXTERNAL_SCRIPT_PATTERN = /<script[^>]+src=\{?["'`]https?:|loadScript\(\s*["'`]https?:|\.src\s*=\s*["'`]https?:/
const SEO_HEADER_PATTERN = /^(x-robots-tag|link|vary|cache-control|content-type|location)$/i
const IMAGE_EXTENSIONS = /\.(png|jpe?g|gif|webp|avif)$/i
const LARGE_IMAGE_BYTES = 1000000
// Prefixes where files under contents/ are the only source of pages, so a missing file means a missing page.
const CHECKED_URL_PREFIX =
    /^\/(docs|blog|tutorials|handbook|product-engineers|founders|newsletter|customers|spotlight)\//
// Pages that gatsby/createPages.ts builds from API data, with no file under contents/.
const GENERATED_URL_PATTERN = /\/(api|references|tags|categories)(\/|$)|^\/docs\/data-pipelines\/\w+s\//
const POCKET_GUIDES_PATH = 'src/constants/pocketGuides.ts'
const PRODUCTION_ORIGIN = 'https://posthog.com'
const MAX_PRODUCTION_CHECKS = 50
// .github/workflows/deploy-preview.yml builds each same-repo PR and deploys it to this Cloudflare Pages project.
const PREVIEW_WORKFLOW = 'deploy-preview.yml'
const PREVIEW_JOB = 'Build & deploy preview'
const previewOrigin = (number) => `https://pr-${number}.posthog-preview.pages.dev`
const SAMPLE_VALUES = ['sample', '1', '.md', 'sample/sub']

function isPagePath(filename) {
    if (!filename || !filename.startsWith('contents/') || !PAGE_EXTENSIONS.test(filename)) {
        return false
    }
    if (filename.startsWith('contents/images/')) {
        return false
    }
    // Pocket guide SKILL.md files are agent instructions, not pages.
    if (/\/SKILL\.md$/.test(filename)) {
        return false
    }
    // Snippets are imported into other pages and have no URL of their own.
    return !filename.split('/').some((segment) => segment.startsWith('_'))
}

// Mirrors the slug that gatsby-source-filesystem's createFilePath builds for a file under contents/.
// pocketGuides maps a volume id to its public path, because gatsby/createPages.ts serves
// contents/learn/<id>/pocket-guide/ at that path (see pocketGuidePageContext).
function contentPathToUrl(filename, pocketGuides = {}) {
    let url = filename.replace(/^contents/, '').replace(PAGE_EXTENSIONS, '')
    url = url.replace(/\/index$/, '')
    const guide = /^\/learn\/([^/]+)\/pocket-guide(\/.*)?$/.exec(url)
    if (guide && pocketGuides[guide[1]]) {
        url = `${pocketGuides[guide[1]]}${guide[2] || ''}`
    }
    return url === '' ? '/' : url
}

// Reads the volume ids and public paths from POCKET_GUIDE_VOLUMES in src/constants/pocketGuides.ts.
function pocketGuidePathsFromSource(source) {
    const paths = {}
    const start = (source || '').indexOf('POCKET_GUIDE_VOLUMES')
    if (start === -1) {
        return paths
    }
    const volumes = source.slice(start, source.indexOf('\n]', start))
    let id = null
    for (const match of volumes.matchAll(/\bid:\s*['"]([^'"]+)['"]|\blearnPath:\s*['"]([^'"]+)['"]/g)) {
        if (match[1]) {
            id = match[1]
            paths[id] = `/pocket-guides/${id}`
        } else if (id) {
            paths[id] = match[2].replace(/\/$/, '')
        }
    }
    return paths
}

function sourceToRegExp(source) {
    const paramPattern = /(\/)?:(\w+)(\([^)]*\))?([*+?])?/g
    let pattern = ''
    let lastIndex = 0
    let match
    while ((match = paramPattern.exec(source)) !== null) {
        pattern += escapeRegExp(source.slice(lastIndex, match.index))
        const [, slash = '', , group, modifier] = match
        const slashPattern = escapeRegExp(slash)
        if (group) {
            const inner = group.slice(1, -1)
            pattern += modifier === '?' ? `(?:${slashPattern}${inner})?` : `${slashPattern}(?:${inner})`
        } else if (modifier === '*') {
            pattern += `(?:${slashPattern}.*)?`
        } else if (modifier === '+') {
            pattern += `${slashPattern}.+`
        } else if (modifier === '?') {
            pattern += `(?:${slashPattern}[^/]+)?`
        } else {
            pattern += `${slashPattern}[^/]+`
        }
        lastIndex = paramPattern.lastIndex
    }
    pattern += escapeRegExp(source.slice(lastIndex))
    return new RegExp(`^${pattern}/?$`)
}

// Concrete URLs that a redirect source matches: each listed alternative of a group, and one value for
// each other parameter. Empty when a parameter has a pattern that no sample value fills.
function sampleUrls(source) {
    const paramPattern = /(\/)?:(\w+)(\([^)]*\))?([*+?])?/g
    let urls = ['']
    let lastIndex = 0
    for (const match of source.matchAll(paramPattern)) {
        const [text, slash = '', , group, modifier] = match
        let values
        if (group) {
            const inner = group.slice(1, -1)
            const alternatives = inner
                .split('|')
                .filter((alternative) => /^(?:[\w-]|\\.)+$/.test(alternative))
                .map((alternative) => alternative.replace(/\\(.)/g, '$1'))
            const generic = SAMPLE_VALUES.find((value) => new RegExp(`^(?:${inner})$`).test(value))
            values = [...new Set([...alternatives, ...(generic ? [generic] : [])])]
        } else {
            values = [modifier === '*' || modifier === '+' ? 'sample/sub' : 'sample']
        }
        const parts = values.map((value) => `${slash}${value}`)
        if (modifier === '?' || (!group && modifier === '*')) {
            parts.push('')
        }
        const literal = source.slice(lastIndex, match.index)
        if (parts.length === 0 || /[(*]/.test(literal)) {
            return []
        }
        urls = urls.flatMap((url) => parts.map((part) => `${url}${literal}${part}`))
        lastIndex = match.index + text.length
    }
    const rest = source.slice(lastIndex)
    return /[(*]/.test(rest) ? [] : [...new Set(urls.map((url) => `${url}${rest}`))]
}

function escapeRegExp(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function redirectFor(redirects, url) {
    return redirects.find((redirect) => {
        if (redirect.has || typeof redirect.source !== 'string') {
            return false
        }
        try {
            return sourceToRegExp(redirect.source).test(url)
        } catch {
            return redirect.source === url
        }
    })
}

function isTemporary(redirect) {
    return redirect.permanent === false || [302, 303, 307].includes(redirect.statusCode)
}

function redirectKey(redirect) {
    return `${redirect.source} -> ${redirect.destination}`
}

function normalizeUrl(url) {
    return url.split(/[?#]/)[0].replace(/\.md$/, '').replace(/\/$/, '') || '/'
}

// True when the URL is a known page or redirect, or sits outside the paths this check can verify.
function resolvesToPage(url, pageUrls, redirects) {
    if (!pageUrls) {
        return true
    }
    const path = normalizeUrl(url)
    if (!CHECKED_URL_PREFIX.test(`${path}/`) || GENERATED_URL_PATTERN.test(path)) {
        return true
    }
    return pageUrls.has(path) || Boolean(redirectFor(redirects, path))
}

function pageUrlsFromTree(tree, pocketGuides = {}) {
    const urls = new Set()
    for (const entry of tree) {
        if (entry.type !== 'blob') {
            continue
        }
        if (isPagePath(entry.path)) {
            urls.add(contentPathToUrl(entry.path, pocketGuides))
        }
        const page = /^src\/pages\/(.*)\.(tsx|ts|jsx|js)$/.exec(entry.path)
        if (page && !/\[|(^|\/)_/.test(page[1])) {
            urls.add(`/${page[1]}`.replace(/\/index$/, '') || '/')
        }
    }
    return urls
}

// Links that the patch adds. A link that is also on a removed line was already there.
function addedLinks(patch) {
    const { added, removed } = parsePatch(patch)
    const existing = new Set(internalLinks(removed))
    return internalLinks(added).filter((link) => !existing.has(link))
}

// Returns the paths that production serves without an error. Production has every page that
// already ships, including routes that gatsby/createPages.ts builds and this check cannot predict.
async function livePaths(urls, origin = PRODUCTION_ORIGIN) {
    const paths = [...new Set(urls.map(normalizeUrl))].slice(0, MAX_PRODUCTION_CHECKS)
    const results = await Promise.all(
        paths.map(async (path) => {
            const url = new URL(path, origin)
            if (url.origin !== origin) {
                return null
            }
            try {
                const response = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(10000) })
                return response.ok ? path : null
            } catch {
                return null
            }
        })
    )
    return results.filter(Boolean)
}

function internalLinks(lines) {
    const links = []
    for (const line of lines) {
        for (const match of line.matchAll(/\]\((\/[^)\s]*)\)|href=["'](\/[^"']*)["']/g)) {
            links.push(match[1] || match[2])
        }
    }
    return links
}

function wordCount(content) {
    const body = (content || '').replace(/^---\n[\s\S]*?\n---/, '')
    return (body.match(/[A-Za-z]{2,}/g) || []).length
}

function parsePatch(patch) {
    const added = []
    const removed = []
    for (const line of (patch || '').split('\n')) {
        if (line.startsWith('+++') || line.startsWith('---')) {
            continue
        }
        if (line.startsWith('+')) {
            added.push(line.slice(1))
        } else if (line.startsWith('-')) {
            removed.push(line.slice(1))
        }
    }
    return { added, removed }
}

// Returns markdown H1 lines that the patch adds, read from the full file so a hunk that starts
// inside a code block does not turn shell comments into headings.
function addedH1s(patch, content) {
    const added = new Set(parsePatch(patch).added.map((line) => line.trim()))
    const headings = []
    let inFence = false
    for (const line of (content || '').split('\n')) {
        if (/^\s*(```|~~~)/.test(line)) {
            inFence = !inFence
            continue
        }
        if (!inFence && /^# \S/.test(line) && added.has(line.trim())) {
            headings.push(line.trim())
        }
    }
    return headings
}

function frontmatterValue(lines, key) {
    const line = lines.find((l) => new RegExp(`^${key}:`).test(l))
    if (line === undefined) {
        return undefined
    }
    return line
        .replace(new RegExp(`^${key}:`), '')
        .trim()
        .replace(/^['"]|['"]$/g, '')
}

function frontmatterLines(content) {
    const match = /^---\n([\s\S]*?)\n---/.exec(content || '')
    return match ? match[1].split('\n') : null
}

function clean(text) {
    return String(text)
        .replace(/[`\r\n]/g, '')
        .slice(0, 200)
}

function analyzeRedirects(baseRedirects, headRedirects, pageUrls = null) {
    const findings = []
    const baseKeys = new Set(baseRedirects.map(redirectKey))
    const headSourceSet = new Set(headRedirects.map((r) => r.source))
    const headSources = headRedirects.filter((r) => !r.has)

    for (const redirect of headRedirects) {
        if (baseKeys.has(redirectKey(redirect)) || redirect.has) {
            continue
        }
        const { source, destination } = redirect
        if (source === destination) {
            findings.push({
                severity: 'blocker',
                title: 'Redirect loop',
                detail: `\`${clean(source)}\` redirects to itself.`,
                fix: 'Point the redirect at the page that replaces it, or remove it.',
                file: 'vercel.json',
            })
            continue
        }
        const next = destination.startsWith('/') && !destination.includes(':') && redirectFor(headSources, destination)
        if (next && next !== redirect) {
            findings.push({
                severity: 'minor',
                title: 'Redirect chain',
                detail: `\`${clean(source)}\` goes to \`${clean(destination)}\`, which redirects again to \`${clean(
                    next.destination
                )}\`. Each extra hop slows crawlers and can dilute ranking signals.`,
                fix: `Point \`${clean(source)}\` straight at the final page.`,
                file: 'vercel.json',
            })
        }
        if (
            !destination.includes(':') &&
            destination.startsWith('/') &&
            !resolvesToPage(destination, pageUrls, headSources)
        ) {
            findings.push({
                severity: 'blocker',
                title: 'Redirect points to a missing page',
                detail: `\`${clean(source)}\` redirects to \`${clean(
                    destination
                )}\`, and no page or redirect exists at that URL, so visitors and crawlers still end on a 404.`,
                fix: 'Point the redirect at a page that exists.',
                file: 'vercel.json',
            })
        } else if (
            !source.includes(':') &&
            source.split('/').filter(Boolean).length >= 2 &&
            destination.split(/[?#]/)[0].split('/').filter(Boolean).length <= 1
        ) {
            findings.push({
                severity: 'minor',
                title: 'Redirect to a generic page',
                detail: `\`${clean(source)}\` redirects to \`${clean(
                    destination
                )}\`. Google treats a redirect from a specific page to a homepage or section index as a soft 404 and drops the old ranking.`,
                fix: 'Redirect to the closest page on the same topic.',
                file: 'vercel.json',
            })
        }
        if (isTemporary(redirect)) {
            findings.push({
                severity: 'minor',
                title: 'Temporary redirect',
                detail: `\`${clean(
                    source
                )}\` uses a temporary redirect, so search engines keep the old URL indexed and do not pass its ranking to the new page.`,
                fix: 'If the move is permanent, remove `statusCode`/`permanent` (Vercel defaults to a permanent 308) or use 301.',
                file: 'vercel.json',
            })
        }
    }

    // Compare by source: a redirect with a new destination still serves the old URL. A redirect is
    // also still served when a page or another redirect at the PR head serves every URL it matched
    // (`/a` -> `/a:ext(\\.md)?`, or `:sdk(node|go)` -> `:sdk(node|go|rust)`).
    const removed = baseRedirects.filter(
        (r) => !headSourceSet.has(r.source) && !r.has && !isStillServed(r.source, pageUrls, headSources)
    )
    if (removed.length > 0) {
        const sample = removed
            .slice(0, 5)
            .map((r) => `\`${clean(r.source)}\``)
            .join(', ')
        findings.push({
            severity: 'blocker',
            title: `${removed.length} redirect${removed.length === 1 ? '' : 's'} removed`,
            detail: `Old URLs that people, search engines, or AI agents still visit will start to return 404: ${sample}${
                removed.length > 5 ? ', and more' : ''
            }.`,
            fix: 'Keep a redirect for any URL that still gets traffic or has backlinks.',
            file: 'vercel.json',
        })
    }
    return findings
}

function isStillServed(source, pageUrls, headSources) {
    const urls = sampleUrls(source)
    return (
        urls.length > 0 &&
        urls.every((url) => (pageUrls && pageUrls.has(normalizeUrl(url))) || Boolean(redirectFor(headSources, url)))
    )
}

// URLs that the PR may stop serving: deleted or moved pages, and samples of removed redirects that
// nothing at the PR head serves yet. The preview build decides if they still work.
function lostUrls(files, baseRedirects, headRedirects, pageUrls, pocketGuides = {}) {
    const headSourceSet = new Set(headRedirects.map((r) => r.source))
    const headSources = headRedirects.filter((r) => !r.has)
    const pages = files
        .map((f) => (f.status === 'removed' ? f.filename : f.status === 'renamed' ? f.previous_filename : null))
        .filter(isPagePath)
        .map((filename) => contentPathToUrl(filename, pocketGuides))
    const redirects = baseRedirects
        .filter((r) => !headSourceSet.has(r.source) && !r.has)
        .flatMap((r) => sampleUrls(r.source))
        .filter((url) => !pageUrls.has(normalizeUrl(url)) && !redirectFor(headSources, url))
    return [...pages, ...redirects].filter((url) => !pageUrls.has(normalizeUrl(url)))
}

function analyzeVercelConfig(baseConfig, headConfig) {
    const findings = []
    const base = baseConfig || {}
    const head = headConfig || {}
    for (const key of ['trailingSlash', 'cleanUrls']) {
        if (JSON.stringify(base[key]) !== JSON.stringify(head[key])) {
            findings.push({
                severity: 'blocker',
                title: `\`${key}\` changed`,
                detail: 'This changes the URL of every page on the site. Google has to re-crawl and re-rank all of them, and old URLs can break.',
                fix: 'Revert unless this is a planned site-wide URL change with redirects in place.',
                file: 'vercel.json',
            })
        }
    }
    if (JSON.stringify(base.rewrites || []) !== JSON.stringify(head.rewrites || [])) {
        findings.push({
            severity: 'minor',
            title: 'Rewrites changed',
            detail: "A rewrite serves one URL with another URL's content. A wrong rewrite can create duplicate pages or hide a page from crawlers.",
            fix: 'Check each changed rewrite in the Vercel preview.',
            file: 'vercel.json',
        })
    }
    const seoHeaders = (config) =>
        JSON.stringify(
            (config.headers || []).map((rule) => ({
                source: rule.source,
                headers: (rule.headers || []).filter((h) => SEO_HEADER_PATTERN.test(h.key)),
            }))
        )
    if (seoHeaders(base) !== seoHeaders(head)) {
        findings.push({
            severity: 'minor',
            title: 'Response headers changed',
            detail: 'Headers such as `X-Robots-Tag`, `Link`, `Vary`, and `Cache-Control` affect how crawlers and AI agents index and cache pages.',
            fix: 'Check the headers of an affected page in the Vercel preview with `curl -I`.',
            file: 'vercel.json',
        })
    }
    return findings
}

// files: [{ filename, status, previous_filename, patch, headContent, baseContent }]
// headRedirects: the redirects array from vercel.json at the PR head.
// ctx.pageUrls: every page URL at the PR head, or null when the tree was not loaded.
// ctx.sizes: file size in bytes by path at the PR head.
// ctx.pocketGuides: pocket guide public paths by volume id, from pocketGuidePathsFromSource.
function analyzeFiles(files, headRedirects, ctx = {}) {
    const findings = []
    const pageUrls = ctx.pageUrls || null
    const sizes = ctx.sizes || {}
    const pocketGuides = ctx.pocketGuides || {}
    const missingLinks = []
    const redirectedLinks = []
    const imagesWithoutAlt = []
    // GitHub reports a heavily edited move (for example .md to .mdx) as a removal plus an addition.
    const servedUrls = new Set(
        files
            .filter((f) => f.status !== 'removed' && isPagePath(f.filename))
            .map((f) => contentPathToUrl(f.filename, pocketGuides))
    )

    for (const file of files) {
        const { filename, status, previous_filename: previousFilename, patch } = file
        const { added, removed } = parsePatch(patch)

        const lostPath = status === 'removed' ? filename : status === 'renamed' ? previousFilename : null
        // vercel.json rewrites every /teams/ URL to the team page, so a deleted team file never returns 404.
        if (lostPath && isPagePath(lostPath) && !lostPath.startsWith('contents/teams/')) {
            const oldUrl = contentPathToUrl(lostPath, pocketGuides)
            if (!servedUrls.has(oldUrl) && !(pageUrls && pageUrls.has(oldUrl)) && !redirectFor(headRedirects, oldUrl)) {
                findings.push({
                    severity: 'blocker',
                    title: status === 'removed' ? 'Page deleted without a redirect' : 'Page moved without a redirect',
                    detail: `\`${clean(
                        oldUrl
                    )}\` will return 404. Google drops its ranking, AI agents lose the page, and every link to it breaks.`,
                    fix:
                        status === 'renamed' && isPagePath(filename)
                            ? `Add \`{ "source": "${clean(oldUrl)}", "destination": "${clean(
                                  contentPathToUrl(filename, pocketGuides)
                              )}" }\` to \`redirects\` in \`vercel.json\`.`
                            : 'Add a redirect in `vercel.json` to the closest page that replaces it.',
                    file: lostPath,
                })
            }
        }

        if (status === 'removed') {
            continue
        }

        const isCode =
            (/^(src|gatsby|plugins|api)\//.test(filename) || /^gatsby-(config|node|ssr|browser)\./.test(filename)) &&
            !PAGE_EXTENSIONS.test(filename)

        const addedNoindex = added.filter(
            (l) =>
                ((isCode || filename === 'vercel.json') && /noindex|nofollow|x-robots-tag/i.test(l)) ||
                (isPagePath(filename) && /^noindex:\s*true/i.test(l))
        )
        // A new page that starts as noindex (an ad landing page, a duplicate) has no ranking to lose.
        if (addedNoindex.length > 0 && status !== 'added') {
            findings.push({
                severity: 'blocker',
                title: 'noindex or X-Robots-Tag added',
                detail: `This change can remove existing pages from Google and AI search: \`${clean(
                    addedNoindex[0].trim()
                )}\``,
                fix: 'Confirm the pages must leave search results. If not, remove the directive.',
                file: filename,
            })
        }

        const robotsLines = [...added, ...removed].filter((l) => ROBOTS_RULE_PATTERN.test(l))
        // Docs often show HTTP headers such as `User-Agent:`, so only robots files and code count.
        if (/(^|\/)robots\.txt$/.test(filename) || (isCode && robotsLines.length > 0)) {
            findings.push({
                severity: 'blocker',
                title: 'robots.txt rules changed',
                detail: 'A wrong rule can block Google or AI crawlers (GPTBot, ClaudeBot, PerplexityBot) from the whole site or a section.',
                fix: 'Check every changed `Disallow` against the pages it matches before merging.',
                file: filename,
            })
        }

        if (isCode && [...added, ...removed].some((l) => /canonical/i.test(l))) {
            findings.push({
                severity: 'minor',
                title: 'Canonical logic changed',
                detail: 'The canonical tag tells Google which URL to rank. A wrong canonical can move ranking to another page or drop a page from the index.',
                fix: 'Check the canonical on a few changed pages in the Vercel preview.',
                file: filename,
            })
        }

        if (filename === 'src/components/seo.tsx' || filename === 'gatsby-ssr.js') {
            findings.push({
                severity: 'blocker',
                title: 'Site-wide head tags changed',
                detail: 'This file writes the title, description, canonical, Open Graph, and structured data for every page.',
                fix: 'Compare the `<head>` of a docs page, a blog post, and the homepage in the Vercel preview against production.',
                file: filename,
            })
        } else if (isCode && status !== 'added' && [...added, ...removed].some((l) => HEAD_TAG_PATTERN.test(l))) {
            findings.push({
                severity: 'minor',
                title: 'Page head tags changed',
                detail: 'This change edits the title, meta description, Open Graph, canonical, or structured data of the pages this component renders.',
                fix: 'Check the `<head>` of an affected page in the Vercel preview.',
                file: filename,
            })
        }

        if (
            filename === 'gatsby-config.js' &&
            [...added, ...removed].some((l) => /sitemap|excludes?\b|serialize/i.test(l))
        ) {
            findings.push({
                severity: 'blocker',
                title: 'Sitemap config changed',
                detail: 'Pages left out of the sitemap get crawled less often, and a broken sitemap slows indexing of new pages.',
                fix: 'Check `/sitemap/sitemap-index.xml` in the Vercel preview and confirm the important pages are still listed.',
                file: filename,
            })
        }

        if (
            ['gatsby/rawMarkdownUtils.ts', 'scripts/generate-md-redirects.js'].includes(filename) ||
            (filename === 'gatsby/onPostBuild.ts' && [...added, ...removed].some((l) => /llms|markdown|\.md/i.test(l)))
        ) {
            findings.push({
                severity: 'minor',
                title: 'llms.txt or Markdown pages changed',
                detail: 'AI agents read `llms.txt` and the `.md` version of each docs page. A break here makes our docs harder for assistants to find and quote.',
                fix: 'Check `/llms.txt` and a few `.md` URLs in the Vercel preview.',
                file: filename,
            })
        }

        // A diff that only adds paths to the matcher leaves every path that is served today unchanged.
        const matcherEntry = (l) => l.trim().replace(/,$/, '')
        const addedPaths = added.map(matcherEntry).filter((p) => !removed.map(matcherEntry).includes(p))
        const onlyAddsMatcherPaths =
            [...added, ...removed].every((l) => /^(['"])\/[^'"]*\1$/.test(matcherEntry(l))) &&
            removed.every((l) => added.map(matcherEntry).includes(matcherEntry(l)))
        if (filename === 'middleware.ts' && onlyAddsMatcherPaths) {
            if (addedPaths.length > 0) {
                findings.push({
                    severity: 'minor',
                    title: 'Markdown serving added for new paths',
                    detail: `The middleware now also runs on ${addedPaths
                        .map((p) => `\`${clean(p.slice(1, -1))}\``)
                        .join(', ')}. Paths that it served before are unchanged.`,
                    fix: 'Fetch each new path with `curl -H "Accept: text/markdown"` in the Vercel preview and confirm it returns Markdown.',
                    file: filename,
                })
            }
        } else if (filename === 'middleware.ts') {
            findings.push({
                severity: 'blocker',
                title: 'Markdown serving for AI agents changed',
                detail: 'This middleware serves the Markdown version of docs, handbook, blog, and newsletter pages to AI agents and to clients that ask for `text/markdown`.',
                fix: 'Fetch a docs page with `curl -H "Accept: text/markdown"` in the Vercel preview and confirm it still returns Markdown.',
                file: filename,
            })
        }

        if (filename === 'gatsby-config.js' && added.some((l) => /trailingSlash|pathPrefix|siteUrl/.test(l))) {
            findings.push({
                severity: 'blocker',
                title: 'Site URL settings changed',
                detail: 'A change to `trailingSlash`, `pathPrefix`, or `siteUrl` changes the URL or canonical of every page.',
                fix: 'Revert unless this is a planned site-wide URL change with redirects in place.',
                file: filename,
            })
        }

        if (isCode && [...added, ...removed].some((l) => BOT_PATTERN.test(l))) {
            findings.push({
                severity: 'minor',
                title: 'Bot or user-agent handling changed',
                detail: 'Code that treats bots differently can block Googlebot or AI crawlers (GPTBot, ClaudeBot, PerplexityBot), or serve them different content.',
                fix: 'Confirm search and AI crawlers still get the full page.',
                file: filename,
            })
        }

        if (/^src\/(templates|layouts)\//.test(filename) && isCode && added.some((l) => CLIENT_ONLY_PATTERN.test(l))) {
            findings.push({
                severity: 'minor',
                title: 'Content may render only in the browser',
                detail: 'This template now renders part of the page only after JavaScript runs. Crawlers and AI agents read the server HTML, so they may not see that content.',
                fix: 'Check that the main text is in the page source (View Source, not DevTools) in the Vercel preview.',
                file: filename,
            })
        }

        if (isCode && added.some((l) => EXTERNAL_SCRIPT_PATTERN.test(l))) {
            findings.push({
                severity: 'blocker',
                title: 'New third-party script',
                detail: 'Extra scripts slow page load and hurt Core Web Vitals, which Google uses for ranking.',
                fix: 'Load it with `async` or `defer`, or only on the pages that need it.',
                file: filename,
            })
        }

        if (IMAGE_EXTENSIONS.test(filename) && status === 'added' && sizes[filename] > LARGE_IMAGE_BYTES) {
            findings.push({
                severity: 'blocker',
                title: 'Large image added',
                detail: `This image is ${(sizes[filename] / 1000000).toFixed(
                    1
                )} MB. Large images slow the page (Largest Contentful Paint), which hurts ranking.`,
                fix: 'Compress it, or upload it to Cloudinary like other site images.',
                file: filename,
            })
        }

        if (isPagePath(filename)) {
            for (const link of addedLinks(patch)) {
                const path = normalizeUrl(link)
                if (!resolvesToPage(link, pageUrls, headRedirects)) {
                    missingLinks.push({ file: filename, link })
                } else if (pageUrls && !pageUrls.has(path) && redirectFor(headRedirects, path)) {
                    redirectedLinks.push({ file: filename, link })
                }
            }
            for (const line of added) {
                if (/!\[\s*\]\(/.test(line) || /<img\b(?![^>]*\balt=)[^>]*>/i.test(line)) {
                    imagesWithoutAlt.push(filename)
                }
            }
        }

        if (isPagePath(filename) && status === 'modified') {
            const beforeTitle = frontmatterValue(removed, 'title')
            const afterTitle = frontmatterValue(added, 'title')
            const normalize = (t) =>
                t
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, ' ')
                    .trim()
            if (
                !filename.startsWith('contents/handbook/') &&
                beforeTitle &&
                afterTitle &&
                normalize(beforeTitle) !== normalize(afterTitle)
            ) {
                findings.push({
                    severity: 'minor',
                    title: 'Page title changed',
                    detail: `\`${clean(contentPathToUrl(filename))}\`: "${clean(beforeTitle)}" becomes "${clean(
                        afterTitle
                    )}". The title is the strongest on-page ranking signal, so a new title can move rankings for the searches this page wins today.`,
                    fix: 'Fine if intended. Keep the main search terms of the old title.',
                    file: filename,
                })
            }
            if (
                frontmatterValue(removed, 'featuredImage') !== undefined &&
                frontmatterValue(added, 'featuredImage') === undefined
            ) {
                findings.push({
                    severity: 'minor',
                    title: 'Featured image removed',
                    detail: `\`${clean(
                        contentPathToUrl(filename)
                    )}\` loses its featured image, which is also its social preview image.`,
                    fix: 'Keep a `featuredImage` unless the page should use the default preview.',
                    file: filename,
                })
            }
            const before = wordCount(file.baseContent)
            const after = wordCount(file.headContent)
            if (file.baseContent && file.headContent && before >= 600 && after < before * 0.5) {
                findings.push({
                    severity: 'minor',
                    title: 'Page lost most of its content',
                    detail: `\`${clean(
                        contentPathToUrl(filename)
                    )}\` goes from about ${before} to ${after} words. Pages that lose their depth tend to lose rankings and AI citations.`,
                    fix: 'Fine if the content moved to another page. Then link to it and check that the old searches are still covered.',
                    file: filename,
                })
            }
        }

        if (isPagePath(filename) && status === 'added') {
            const lines = frontmatterLines(file.headContent) || []
            const title = frontmatterValue(lines, 'title') || ''
            const description = frontmatterValue(lines, 'description') || ''
            if (title.length > 65) {
                findings.push({
                    severity: 'minor',
                    title: 'Title too long',
                    detail: `The new title has ${title.length} characters, so Google cuts it off in search results.`,
                    fix: 'Keep the title under 60 characters, with the main search term first.',
                    file: filename,
                })
            }
            if (description.length > 160) {
                findings.push({
                    severity: 'minor',
                    title: 'Description too long',
                    detail: `The new description has ${description.length} characters, so Google cuts it off in search results.`,
                    fix: 'Keep the description under 155 characters.',
                    file: filename,
                })
            }
        }

        if (isPagePath(filename) && status === 'modified') {
            for (const key of ['title', 'description']) {
                const before = frontmatterValue(removed, key)
                const after = frontmatterValue(added, key)
                if (before && (after === undefined || after === '')) {
                    findings.push({
                        severity: 'minor',
                        title: `Page ${key} removed`,
                        detail: `\`${clean(
                            contentPathToUrl(filename)
                        )}\` loses its \`${key}\`, which search results and AI answers use to describe the page.`,
                        fix: `Keep a \`${key}\` in the frontmatter.`,
                        file: filename,
                    })
                }
            }
        }

        if (isPagePath(filename)) {
            const lines = frontmatterLines(file.headContent)
            if (lines && status === 'added' && !frontmatterValue(lines, 'title')) {
                findings.push({
                    severity: 'minor',
                    title: 'New page has no title',
                    detail: `\`${clean(
                        contentPathToUrl(filename)
                    )}\` has no \`title\` in its frontmatter, so it has no proper title tag or H1.`,
                    fix: 'Add a `title` to the frontmatter.',
                    file: filename,
                })
            }
            const rendersTitleAsH1 =
                lines && (filename.startsWith('contents/docs/') || frontmatterValue(lines, 'showTitle') === 'true')
            const headings = rendersTitleAsH1 ? addedH1s(patch, file.headContent) : []
            if (headings.length > 0) {
                findings.push({
                    severity: 'minor',
                    title: 'Second H1 on the page',
                    detail: `The template already renders the page title as the H1, and this adds \`${clean(
                        headings[0]
                    )}\`. Two H1s make the main topic less clear to search engines.`,
                    fix: 'Use `##` for headings in the page body.',
                    file: filename,
                })
            }
        }
    }

    const examples = (items) =>
        items
            .slice(0, 3)
            .map((i) => `\`${clean(i.link)}\` in \`${clean(i.file)}\``)
            .join(', ') + (items.length > 3 ? `, and ${items.length - 3} more` : '')
    if (missingLinks.length > 0) {
        findings.push({
            severity: 'blocker',
            title: `${missingLinks.length} link${missingLinks.length === 1 ? '' : 's'} to missing pages`,
            detail: `No page or redirect exists at ${examples(
                missingLinks
            )}. Broken links waste crawl budget and send readers to a 404.`,
            fix: 'Fix the path, or add the missing redirect.',
            file: missingLinks[0].file,
        })
    }
    if (redirectedLinks.length > 0) {
        findings.push({
            severity: 'minor',
            title: `${redirectedLinks.length} link${redirectedLinks.length === 1 ? '' : 's'} through a redirect`,
            detail: `${examples(
                redirectedLinks
            )} go through a redirect. Direct links pass ranking signals better and load faster.`,
            fix: 'Link to the final URL instead.',
            file: redirectedLinks[0].file,
        })
    }
    const altFiles = [...new Set(imagesWithoutAlt)]
    if (altFiles.length > 0) {
        findings.push({
            severity: 'minor',
            title: 'Images without alt text',
            detail: `New images in ${altFiles
                .slice(0, 3)
                .map((f) => `\`${clean(f)}\``)
                .join(', ')} have no alt text. Search engines and AI agents use alt text to understand images.`,
            fix: 'Describe each image in its alt text.',
            file: altFiles[0],
        })
    }
    return findings
}

function buildComment(findings, { reviewer, backupNote, imageUrl }) {
    const blockers = findings.filter((f) => f.severity === 'blocker')
    const minors = findings.filter((f) => f.severity === 'minor')
    const section = (heading, items) =>
        items.length === 0
            ? ''
            : `**${heading} (${items.length})**\n\n` +
              items
                  .slice(0, 10)
                  .map((f) => `- **${f.title}** in \`${clean(f.file)}\`\n  ${f.detail}\n  _Fix:_ ${f.fix}`)
                  .join('\n') +
              (items.length > 10 ? `\n- …and ${items.length - 10} more` : '') +
              '\n\n'

    return (
        `${COMMENT_MARKER}\n` +
        `![AEO/SEO: I'm in danger](${imageUrl})\n\n` +
        `### This PR may affect SEO/AEO\n\n` +
        `@${reviewer}, please review the items below before this PR merges. ${backupNote}\n\n` +
        section('🚨 Likely to hurt search or AI visibility', blockers) +
        (minors.length === 0
            ? ''
            : `<details><summary>Minor (${minors.length})</summary>\n\n${section('Minor', minors)}</details>\n\n`) +
        `<sub>This comment updates on each push. The check reads the diff only, so it can miss problems or flag safe changes. If this is a false alarm, reply here so the check can improve.</sub>`
    )
}

function buildResolvedComment() {
    return `${COMMENT_MARKER}\n✅ The latest commit has no critical SEO/AEO risks that this check can find.`
}

async function getJsonFile(github, owner, repo, path, ref) {
    try {
        const { data } = await github.rest.repos.getContent({
            owner,
            repo,
            path,
            ref,
            mediaType: { format: 'raw' },
        })
        return JSON.parse(typeof data === 'string' ? data : Buffer.from(data).toString('utf8'))
    } catch (error) {
        if (error.status === 404) {
            return null
        }
        throw error
    }
}

async function getText(github, owner, repo, path, ref) {
    try {
        const { data } = await github.rest.repos.getContent({ owner, repo, path, ref, mediaType: { format: 'raw' } })
        return typeof data === 'string' ? data : Buffer.from(data).toString('utf8')
    } catch (error) {
        if (error.status === 404) {
            return null
        }
        throw error
    }
}

// The preview build of the PR head serves every page that Gatsby builds, which includes pages from
// Strapi and other APIs that have no file in the tree. It does not apply the vercel.json redirects.
// Returns 'pending' while the build runs, because the check runs again when it completes.
async function previewFor(github, owner, repo, pr) {
    if (pr.head.repo?.full_name !== pr.base.repo.full_name) {
        return null
    }
    // A push starts this check and the preview build together, so give the build time to show.
    let latest
    for (let attempt = 0; attempt < 4 && !latest; attempt++) {
        if (attempt > 0) {
            await new Promise((resolve) => setTimeout(resolve, 15000))
        }
        const { data } = await github.rest.actions.listWorkflowRuns({
            owner,
            repo,
            workflow_id: PREVIEW_WORKFLOW,
            head_sha: pr.head.sha,
            per_page: 1,
        })
        latest = data.workflow_runs[0]
    }
    if (!latest) {
        return null
    }
    if (latest.status !== 'completed') {
        return 'pending'
    }
    // Other jobs in the workflow, such as the broken link check, can fail after the deploy.
    const { data } = await github.rest.actions.listJobsForWorkflowRun({ owner, repo, run_id: latest.id })
    const deploy = data.jobs.find((job) => job.name === PREVIEW_JOB)
    return deploy?.conclusion === 'success' ? previewOrigin(pr.number) : null
}

async function checkPullRequest({ github, core, owner, repo, number, reviewer, backupNote, headSha }) {
    const { data: pr } = await github.rest.pulls.get({ owner, repo, pull_number: number })
    if (pr.state !== 'open' || pr.draft) {
        core.info(`#${number}: skipped (${pr.draft ? 'draft' : pr.state})`)
        return
    }
    if (headSha && headSha !== pr.head.sha) {
        core.info(`#${number}: skipped (the preview is for an old commit)`)
        return
    }
    const preview = await previewFor(github, owner, repo, pr)
    if (preview === 'pending') {
        core.info(`#${number}: skipped until the preview build completes`)
        return
    }

    const files = await github.paginate(github.rest.pulls.listFiles, {
        owner,
        repo,
        pull_number: number,
        per_page: 100,
    })

    // Compare with the commit the branch started from. pr.base.sha can be newer, and then changes
    // that landed on the base branch later look like this PR removed them.
    const { data: comparison } = await github.rest.repos.compareCommitsWithBasehead({
        owner,
        repo,
        basehead: `${pr.base.sha}...${pr.head.sha}`,
        per_page: 1,
    })
    const baseSha = comparison.merge_base_commit.sha

    const touchesPages = files.some((f) => isPagePath(f.filename) || isPagePath(f.previous_filename))
    const touchesVercel = files.some((f) => f.filename === 'vercel.json')
    let pageUrls = null
    const sizes = {}
    const pocketGuides =
        touchesPages || touchesVercel
            ? pocketGuidePathsFromSource(await getText(github, owner, repo, POCKET_GUIDES_PATH, pr.head.sha))
            : {}
    if (touchesPages || touchesVercel || files.some((f) => IMAGE_EXTENSIONS.test(f.filename))) {
        const { data: tree } = await github.rest.git.getTree({ owner, repo, tree_sha: pr.head.sha, recursive: 'true' })
        if (!tree.truncated) {
            pageUrls = pageUrlsFromTree(tree.tree, pocketGuides)
        }
        for (const entry of tree.tree) {
            sizes[entry.path] = entry.size
        }
    }

    for (const file of files) {
        if (!isPagePath(file.filename) || file.status === 'removed') {
            continue
        }
        const removedLines = parsePatch(file.patch).removed.length
        // Full file text is only needed for new pages, added H1s, and large removals.
        if (file.status === 'added' || /\n\+# \S/.test(file.patch || '') || removedLines >= 20) {
            file.headContent = await getText(github, owner, repo, file.filename, pr.head.sha)
        }
        if (file.status === 'modified' && removedLines >= 20) {
            file.baseContent = await getText(github, owner, repo, file.filename, baseSha)
        }
    }

    const headConfig =
        touchesPages || touchesVercel ? await getJsonFile(github, owner, repo, 'vercel.json', pr.head.sha) : null
    const headRedirects = headConfig?.redirects || []
    const baseConfig = touchesVercel ? await getJsonFile(github, owner, repo, 'vercel.json', baseSha) : null

    if (pageUrls && preview) {
        const urls = [
            ...files.filter((f) => isPagePath(f.filename)).flatMap((f) => addedLinks(f.patch)),
            ...(touchesVercel ? headRedirects.map((r) => r.destination) : []),
        ].filter((url) => url?.startsWith('/') && !url.includes(':') && !resolvesToPage(url, pageUrls, headRedirects))
        urls.push(
            ...lostUrls(files, touchesVercel ? baseConfig?.redirects || [] : [], headRedirects, pageUrls, pocketGuides)
        )
        for (const path of await livePaths(urls, preview)) {
            pageUrls.add(path)
        }
    }

    if (pageUrls) {
        // Before a link or redirect target counts as missing, confirm that production does not serve it.
        const baseKeys = new Set((baseConfig?.redirects || []).map(redirectKey))
        const targets = [
            ...files.filter((f) => isPagePath(f.filename)).flatMap((f) => addedLinks(f.patch)),
            ...(touchesVercel ? headRedirects : [])
                .filter((r) => !baseKeys.has(redirectKey(r)) && r.destination?.startsWith('/'))
                .map((r) => r.destination),
        ].filter((url) => !url.includes(':') && !resolvesToPage(url, pageUrls, headRedirects))
        for (const path of await livePaths(targets)) {
            pageUrls.add(path)
        }
    }

    const findings = analyzeFiles(files, headRedirects, { pageUrls, sizes, pocketGuides })
    if (touchesVercel) {
        findings.push(...analyzeRedirects(baseConfig?.redirects || [], headRedirects, pageUrls))
        findings.push(...analyzeVercelConfig(baseConfig, headConfig))
    }

    const comments = await github.paginate(github.rest.issues.listComments, {
        owner,
        repo,
        issue_number: number,
        per_page: 100,
    })
    const existing = comments.find((c) => c.user?.type === 'Bot' && c.body?.includes(COMMENT_MARKER))

    // Only blockers start a comment or ping the reviewer. Minor items show only next to a blocker.
    if (!findings.some((f) => f.severity === 'blocker')) {
        if (existing && !existing.body.includes('✅')) {
            await github.rest.issues.updateComment({
                owner,
                repo,
                comment_id: existing.id,
                body: buildResolvedComment(),
            })
        }
        core.info(`#${number}: no findings`)
        return
    }

    const imageUrl = `https://raw.githubusercontent.com/${owner}/${repo}/refs/heads/${pr.base.ref}/${IMAGE_PATH}`
    const body = buildComment(findings, { reviewer, backupNote, imageUrl })
    if (existing) {
        // Editing a comment does not notify anyone, so later pushes do not ping the reviewer again.
        await github.rest.issues.updateComment({ owner, repo, comment_id: existing.id, body })
    } else {
        await github.rest.issues.createComment({ owner, repo, issue_number: number, body })
        if (pr.user.login.toLowerCase() !== reviewer.toLowerCase()) {
            try {
                await github.rest.pulls.requestReviewers({ owner, repo, pull_number: number, reviewers: [reviewer] })
            } catch (error) {
                core.warning(`#${number}: could not request a review from ${reviewer}: ${error.message}`)
            }
        }
    }
    core.info(`#${number}: ${findings.length} finding(s)`)
}

async function run({ github, context, core }) {
    const { owner, repo } = context.repo
    const reviewer = process.env.SEO_REVIEWER
    const backupNote = process.env.SEO_BACKUP_NOTE || ''
    const workflowRun = context.payload.workflow_run
    const numbers = context.payload.pull_request
        ? [context.payload.pull_request.number]
        : workflowRun
        ? workflowRun.pull_requests.map((pr) => pr.number)
        : (process.env.PR_NUMBERS || '')
              .split(',')
              .map((n) => parseInt(n.trim(), 10))
              .filter((n) => Number.isInteger(n) && n > 0)

    for (const number of numbers) {
        await checkPullRequest({
            github,
            core,
            owner,
            repo,
            number,
            reviewer,
            backupNote,
            headSha: workflowRun?.head_sha,
        })
    }
}

module.exports = {
    run,
    analyzeFiles,
    analyzeRedirects,
    analyzeVercelConfig,
    pageUrlsFromTree,
    buildComment,
    contentPathToUrl,
    pocketGuidePathsFromSource,
    sampleUrls,
    lostUrls,
    isPagePath,
    redirectFor,
    addedH1s,
}
