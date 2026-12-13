import { GatsbyNode, Reporter } from 'gatsby'

import path from 'path'
import fs from 'fs'
import { execFile } from 'child_process'
import { promisify } from 'util'
import { setTimeout as delay } from 'timers/promises'

import { fetchAndProcessMCPTools, writeMCPToolsToFile } from './utils/fetchMCPTools'
import { fetchScoutSkills, writeScoutSkillsToFile } from './utils/fetchScoutSkills'
import { enrichVideos } from './enrichVideos'
import { cacheFetchResponsesInDevelopment } from './devFetchCache'
import { PUBLISHED_SDK_REFERENCES, VERSION_ONLY_REFERENCE_SDKS, isSdkReferencePage } from './sdkMarkdownReferences'

export const PAGEVIEW_CACHE_KEY = 'onPreBootstrap@@posthog-pageviews'
export const MCP_TOOLS_CACHE_KEY = 'onPreBootstrap@@mcp-tools'

const GATSBY_SOURCE_GIT_CACHE_DIR = path.resolve(__dirname, '../.cache/gatsby-source-git')
const BRANCH_MANIFEST_FILE = path.join(GATSBY_SOURCE_GIT_CACHE_DIR, '.branch-manifest.json')

// Download the region-independent release artifact. Runtime regions and proxies come from data-asset-host.
const POSTHOG_BOOTSTRAP_URL = 'https://us-assets.i.posthog.com/static/1/loader-bootstrap.js'

/**
 * Invalidates the gatsby-source-git cache if the configured branch has changed.
 * This prevents stale docs from being served when switching GATSBY_POSTHOG_BRANCH.
 */
function invalidateGitCacheIfBranchChanged(): void {
    const currentBranch = process.env.GATSBY_POSTHOG_BRANCH || 'master'

    // Read the stored branch from the manifest file
    let storedBranch: string | null = null
    if (fs.existsSync(BRANCH_MANIFEST_FILE)) {
        try {
            const manifest = JSON.parse(fs.readFileSync(BRANCH_MANIFEST_FILE, 'utf-8'))
            storedBranch = manifest.branch
        } catch {
            // Manifest is corrupted, treat as no stored branch
        }
    }

    // If the branch has changed, clear the gatsby-source-git cache
    if (storedBranch !== null && storedBranch !== currentBranch) {
        console.log(`GATSBY_POSTHOG_BRANCH changed from '${storedBranch}' to '${currentBranch}'`)
        console.log('Clearing gatsby-source-git cache…')

        // Remove the entire gatsby-source-git cache directory
        if (fs.existsSync(GATSBY_SOURCE_GIT_CACHE_DIR)) {
            fs.rmSync(GATSBY_SOURCE_GIT_CACHE_DIR, { recursive: true, force: true })
        }
    }

    // Ensure the cache directory exists and write the current branch to the manifest
    if (!fs.existsSync(GATSBY_SOURCE_GIT_CACHE_DIR)) {
        fs.mkdirSync(GATSBY_SOURCE_GIT_CACHE_DIR, { recursive: true })
    }
    fs.writeFileSync(BRANCH_MANIFEST_FILE, JSON.stringify({ branch: currentBranch }))
}

const execFileAsync = promisify(execFile)

async function sparseCloneGitSource(store): Promise<void> {
    const { name, remote, branch, patterns } = store
        .getState()
        .flattenedPlugins.find((plugin) => plugin.name === 'gatsby-source-git').pluginOptions
    const cloneDir = path.join(GATSBY_SOURCE_GIT_CACHE_DIR, name)
    if (fs.existsSync(cloneDir)) return

    try {
        await execFileAsync('git', [
            'clone',
            '--depth=1',
            `--branch=${branch}`,
            '--filter=blob:none',
            '--no-checkout',
            remote,
            cloneDir,
        ])
        await execFileAsync('git', ['-C', cloneDir, 'sparse-checkout', 'set', '--no-cone', ...patterns])
        await execFileAsync('git', ['-C', cloneDir, 'checkout', branch])
    } catch (error) {
        console.warn('Sparse clone of gatsby-source-git failed, falling back to a full clone:', error)
        fs.rmSync(cloneDir, { recursive: true, force: true })
    }
}

async function downloadPostHogBootstrap(): Promise<string> {
    for (let attempt = 0; ; attempt++) {
        let retryable = true
        try {
            // A Request bypasses the URL-only development cache for this mutable asset.
            const response = await fetch(
                new Request(POSTHOG_BOOTSTRAP_URL, {
                    cache: 'no-store',
                    signal: AbortSignal.timeout(30000),
                })
            )
            if (!response.ok) {
                retryable = response.status === 408 || response.status === 429 || response.status >= 500
                await response.body?.cancel()
                throw new Error(`Unable to download PostHog bootstrap: HTTP ${response.status}`)
            }
            const bootstrap = (await response.text()).replace(/\n\/\/# sourceMappingURL=.*\s*$/, '\n')
            retryable = false
            if (!bootstrap.trim()) {
                throw new Error('Downloaded PostHog bootstrap is empty')
            }
            return bootstrap
        } catch (error) {
            if (!retryable || attempt === 2) throw error
            await delay(500 * 2 ** attempt)
        }
    }
}

const LIBRARIES = path.resolve(__dirname, '../contents/docs/libraries')

/**
 * Writes each SDK reference that Strapi stores as Markdown to contents/docs/libraries/<sdk>/<version>.md,
 * so it builds like any other docs page. The SDK repo writes the page, front matter included.
 * These files are gitignored, and the ones from the last build are removed first. They render as
 * plain Markdown, never as MDX (see gatsby/sdkMarkdownReferences.js).
 * Strapi stores the default reference as `reference`, and gatsby/onCreateNode.ts maps it to `/docs/libraries/<sdk>`.
 * `gatsby build` fails when one of the published SDKs is missing rather than deploying 404s; `gatsby develop` only logs it.
 * `sdk-references` is the Strapi collection these rows live in. It used to hold the HogRef JSON rows too, so the name
 * predates Markdown, but squeak-strapi deletes those rows and only syncs Markdown now.
 */
async function writeSdkMarkdownReferences(reporter: Reporter): Promise<void> {
    const host = process.env.GATSBY_SQUEAK_API_HOST
    if (!host) return
    const query = [
        'filters[markdown][$notNull]=true',
        'filters[referenceId][$notNull]=true',
        'filters[version][$notNull]=true',
        'fields[0]=referenceId',
        'fields[1]=version',
        'fields[2]=markdown',
        'pagination[pageSize]=100',
    ].join('&')
    const attempts = 3
    let data
    for (let attempt = 1; ; attempt++) {
        try {
            const res = await fetch(`${host}/api/sdk-references?${query}`, { signal: AbortSignal.timeout(30000) })
            if (!res.ok) throw new Error(`HTTP ${res.status}`)
            ;({ data } = await res.json())
            break
        } catch (error) {
            if (attempt === attempts) {
                reporter.panicOnBuild(`Couldn't fetch the Markdown SDK references after ${attempts} attempts: ${error}`)
                return
            }
            await delay(attempt * 5000)
        }
    }
    for (const sdk of fs.existsSync(LIBRARIES) ? fs.readdirSync(LIBRARIES) : []) {
        const dir = path.join(LIBRARIES, sdk)
        if (!fs.statSync(dir).isDirectory()) continue
        for (const file of fs.readdirSync(dir).filter(isSdkReferencePage)) fs.rmSync(path.join(dir, file))
    }
    for (const { attributes } of data ?? []) {
        if (!attributes.referenceId || !attributes.version) continue
        if (!PUBLISHED_SDK_REFERENCES.includes(attributes.referenceId)) continue
        const sdk = attributes.referenceId.replace(/^posthog-/, '')
        // A major version, such as 7, is served at 7.x.x. Other pages keep their name.
        const page = isNaN(Number(attributes.version)) ? attributes.version : `${attributes.version}.x.x`
        // A page can only be one of the names above, so a row can't replace a hand-written page.
        // Each name must also be one plain path segment, so a row can't write outside contents/docs/libraries.
        if (!isSdkReferencePage(`${page}.md`)) continue
        if ([sdk, page].some((name) => name !== path.basename(name) || name.startsWith('.'))) continue
        const dir = path.join(LIBRARIES, sdk)
        fs.mkdirSync(dir, { recursive: true })
        fs.writeFileSync(path.join(dir, `${page}.md`), attributes.markdown)
    }
    const missing = PUBLISHED_SDK_REFERENCES.filter((id) => {
        const expectedFile = VERSION_ONLY_REFERENCE_SDKS[id] ? `${VERSION_ONLY_REFERENCE_SDKS[id]}.md` : 'reference.md'
        return !fs.existsSync(path.join(LIBRARIES, id.replace(/^posthog-/, ''), expectedFile))
    })
    if (missing.length) {
        reporter.panicOnBuild(
            `Strapi has no reference page for ${missing.join(', ')}, which serves their SDK reference pages.`
        )
    }
}

export const onPreBootstrap: GatsbyNode['onPreBootstrap'] = async ({ cache, store, reporter }) => {
    await writeSdkMarkdownReferences(reporter)
    cacheFetchResponsesInDevelopment()
    // Invalidate gatsby-source-git cache if branch has changed
    invalidateGitCacheIfBranchChanged()
    await sparseCloneGitSource(store)
    // Enrich video data with thumbnails and titles from APIs
    await enrichVideos()
    if (process.env.GATSBY_POSTHOG_API_KEY && process.env.GATSBY_POSTHOG_API_HOST) {
        const bootstrap = await downloadPostHogBootstrap()
        const assetHost = process.env.GATSBY_POSTHOG_ASSET_HOST
        const assetHostConfig = assetHost
            ? `asset_host: "${assetHost}",\n    strict_script_versioning: true,\n    `
            : ''
        const posthogScript = `posthog.init("${process.env.GATSBY_POSTHOG_API_KEY}", {
    api_host: "${process.env.GATSBY_POSTHOG_API_HOST}",
    ui_host: "${process.env.GATSBY_POSTHOG_UI_HOST}",
    defaults: 'latest',
    ${assetHostConfig}capture_pageview: false,
    capture_pageleave: true,
    // A windowed page scrolls inside its app window, not the document, so the default
    // document scroll root reports "100% scrolled" for everyone. ScrollArea marks the
    // viewport with data-scroll-root while that viewport is what scrolls, and 'html'
    // keeps the default behavior for a page that scrolls the document instead.
    scroll_root_selector: ['[data-scroll-root]', 'html'],
    persistence: 'localStorage+cookie',
    cookie_persisted_properties: ['prod_interest'],
    uuid_version:'v7',
    session_recording: {
        maskAllInputs: false,
        maskInputOptions: {
            password: true,
        },
    },
    error_tracking: {
        __capturePostHogExceptions: true,
    },
    metrics: {
        flags: true,
        serviceName: 'posthog.com',
    },
    // Drop exceptions coming from local dev servers so developers' local
    // exceptions (e.g. Gatsby dev-server ChunkLoadErrors on hot recompiles)
    // don't pollute production error tracking. Real users are never on localhost.
    before_send: function (event) {
        var hostname = window.location.hostname
        if (event && event.event === '$exception' && (hostname === 'localhost' || hostname === '127.0.0.1')) {
            return null
        }
        return event
    },
    capture_webmcp: true,
    person_profiles: 'identified_only',
    __preview_heatmaps: true,
    opt_in_site_apps: true,
    __preview_remote_config: true,
    __preview_flags_v2: true,
    __preview_lazy_load_replay: true,
    __preview_capture_bot_pageviews: true,
    __preview_disable_xhr_credentials: true,
    // Tune rageclick detection to cut false positives from toggles and other
    // flip-to-see controls: require 4 rapid clicks (default 3) within 750ms of
    // each other (default 1000ms) before treating a burst as a $rageclick.
    rageclick: {
        click_count: 4,
        timeout_ms: 750,
    },
})`
        const scriptsDir = path.resolve(__dirname, '../static/scripts')
        fs.writeFileSync(path.join(scriptsDir, 'posthog-bootstrap.js'), bootstrap)
        fs.writeFileSync(path.join(scriptsDir, 'posthog-init.js'), posthogScript)
    }

    // Copy hedgehog mode assets to public folder
    const source = path.resolve('node_modules/@posthog/hedgehog-mode/assets')
    const hedgehogModeDir = path.resolve(__dirname, '../public/hedgehog-mode')
    fs.cpSync(source, hedgehogModeDir, { recursive: true })

    // Fetch and process MCP tool definitions
    const mcpToolsData = await fetchAndProcessMCPTools()
    writeMCPToolsToFile(mcpToolsData)

    // Fetch the scout SKILL.md files the pocket guides render. The monorepo owns them, so a guide
    // and the app's create-scout modal can never disagree about what a scout does.
    writeScoutSkillsToFile(await fetchScoutSkills())

    // Cache the data if successful
    if (!mcpToolsData.error && mcpToolsData.categories) {
        await cache.set(MCP_TOOLS_CACHE_KEY, mcpToolsData)
    }

    if (process.env.POSTHOG_APP_API_KEY && !(await cache.get(PAGEVIEW_CACHE_KEY))) {
        const pageViews: Record<string, number> = {}

        const res = await fetch('https://us.posthog.com/api/projects/2/query/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${process.env.POSTHOG_APP_API_KEY}`,
            },
            body: JSON.stringify({
                query: {
                    kind: 'HogQLQuery',
                    query: "SELECT properties.$pathname, count() FROM events WHERE event = '$pageview' AND properties.$host = 'posthog.com' AND timestamp >= now() - INTERVAL 30 DAY GROUP BY properties.$pathname ORDER BY count() DESC LIMIT 2000",
                },
            }),
        })

        if (res.status !== 200) {
            console.error('Something went wrong when fetching pageview stats')
            return
        }

        const data = await res.json()

        data.results.forEach(([pathname, count]) => {
            pageViews[pathname.replace(/\/$/, '')] = count
        })

        await cache.set(PAGEVIEW_CACHE_KEY, pageViews)
    }
}
