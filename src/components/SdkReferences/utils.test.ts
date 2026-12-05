/**
 * Versioned SDK reference path parsing, URL routing, and Vercel redirect invariants.
 *
 * Run: pnpm test:sdk-references
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, test } from 'node:test'
import { compile, pathToRegexp } from 'path-to-regexp'

import sdkMarkdownReferences from '../../../gatsby/sdkMarkdownReferences.js'
import { LOGOS } from '../../constants/logos.ts'
import {
    LIBRARY_REFERENCE_SDK_IDS,
    PUBLISHED_SDK_METADATA,
    SUPPORTED_SDK_IDS,
    VERSION_ONLY_REFERENCE_SDKS,
    getSdkReferenceUrl,
    parseVersionedReferenceSlug,
    safeReferenceAnchorId,
    unwrapSanitizedAnchorId,
} from './utils.ts'

const {
    PUBLISHED_SDK_REFERENCES,
    getLegacyHogRefSdkIds,
    isNoindexSdkReference,
    sdkReferenceSlug,
    shouldBuildSdkReferenceNode,
} = sdkMarkdownReferences

type VercelHeaderRule = {
    source: string
    headers: Array<{ key: string; value: string }>
}

type VercelRedirect = {
    source: string
    destination: string
    statusCode?: number
    permanent?: boolean
    has?: unknown[]
    missing?: unknown[]
}

const vercelConfig = JSON.parse(readFileSync(new URL('../../../vercel.json', import.meta.url), 'utf8')) as {
    headers: VercelHeaderRule[]
    redirects: VercelRedirect[]
    rewrites: unknown[]
}

function hasNoindexHeader(pathname: string): boolean {
    return vercelConfig.headers.some((rule) => {
        if (!rule.headers.some((h) => h.key.toLowerCase() === 'x-robots-tag' && h.value.includes('noindex'))) {
            return false
        }
        return pathToRegexp(rule.source, [], { strict: true, sensitive: true, delimiter: '/' }).test(pathname)
    })
}

function resolveFirstRedirect(pathname: string): { destination: string; statusCode?: number; source: string } | null {
    for (const redirect of vercelConfig.redirects) {
        if (redirect.has?.length || redirect.missing?.length) continue
        const keys: Array<{ name: string | number }> = []
        const re = pathToRegexp(redirect.source, keys, { strict: true, sensitive: true, delimiter: '/' })
        const match = re.exec(pathname)
        if (!match) continue
        let destination = redirect.destination
        keys.forEach((key, index) => {
            destination = destination.replace(new RegExp(`:${key.name}[*+?]?`, 'g'), match[index + 1] ?? '')
        })
        return { destination, statusCode: redirect.statusCode, source: redirect.source }
    }
    return null
}

describe('parseVersionedReferenceSlug', () => {
    test('splits an SDK id from its version', () => {
        assert.deepEqual(parseVersionedReferenceSlug('posthog-python-7.26.0'), {
            sdk: 'posthog-python',
            version: '7.26.0',
        })
    })

    test('prefers the longest SDK id', () => {
        assert.deepEqual(parseVersionedReferenceSlug('posthog-react-native-1.2.3'), {
            sdk: 'posthog-react-native',
            version: '1.2.3',
        })
    })

    test('parses every migrated SDK including posthog-rust and resolves its library URL', () => {
        for (const sdkId of LIBRARY_REFERENCE_SDK_IDS) {
            const parsed = parseVersionedReferenceSlug(`${sdkId}-1.2.3`)
            assert.deepEqual(parsed, { sdk: sdkId, version: '1.2.3' })
            const slug = sdkId.replace(/^posthog-/, '')
            const versionPage = VERSION_ONLY_REFERENCE_SDKS[sdkId]
            const expected = versionPage ? `/docs/libraries/${slug}/${versionPage}` : `/docs/libraries/${slug}`
            assert.equal(getSdkReferenceUrl(parsed!.sdk), expected)
        }
    })

    test('ignores a .md suffix and a types subpath', () => {
        assert.deepEqual(parseVersionedReferenceSlug('posthog-node-4.0.1.md'), {
            sdk: 'posthog-node',
            version: '4.0.1',
        })
        assert.deepEqual(parseVersionedReferenceSlug('posthog-js-1.0.0/types/Survey'), {
            sdk: 'posthog-js',
            version: '1.0.0',
        })
    })

    test('returns null when no version was asked for', () => {
        assert.equal(parseVersionedReferenceSlug('posthog-python'), null)
        assert.equal(parseVersionedReferenceSlug('posthog-python.md'), null)
        assert.equal(parseVersionedReferenceSlug('version-unavailable'), null)
    })

    test('returns null for an unknown SDK', () => {
        assert.equal(parseVersionedReferenceSlug('posthog-jsx-1.0.0'), null)
    })
})

describe('sdkReferenceSlug, getSdkReferenceUrl, and getLegacyHogRefSdkIds', () => {
    test('LIBRARY_REFERENCE_SDK_IDS shares PUBLISHED_SDK_REFERENCES directly', () => {
        assert.equal(LIBRARY_REFERENCE_SDK_IDS, PUBLISHED_SDK_REFERENCES)
    })

    test('skips reference.md node creation for version-only SDKs and keeps their canonical version indexed', () => {
        assert.equal(shouldBuildSdkReferenceNode('docs/libraries/js/reference.md'), false)
        assert.equal(shouldBuildSdkReferenceNode('docs/libraries/js/1.x.x.md'), true)
        assert.equal(shouldBuildSdkReferenceNode('docs/libraries/python/reference.md'), true)
        assert.equal(sdkReferenceSlug('docs/libraries/js/1.x.x.md'), '/docs/libraries/js/1.x.x')
        assert.equal(sdkReferenceSlug('docs/libraries/go/reference.md'), '/docs/libraries/go')
        assert.equal(sdkReferenceSlug('docs/libraries/python/reference.md'), '/docs/libraries/python')
        assert.equal(sdkReferenceSlug('docs/libraries/go/2.x.x.md'), '/docs/libraries/go/2.x.x')
        assert.equal(sdkReferenceSlug('docs/libraries/go/migration.md'), '/docs/libraries/go/migration')
        assert.equal(isNoindexSdkReference('/docs/libraries/js/1.x.x'), false)
        assert.equal(isNoindexSdkReference('/docs/libraries/python/7.x.x'), true)
        assert.equal(isNoindexSdkReference('/docs/libraries/python'), false)
    })

    test('routes SDKs with markdown references to /docs/libraries/<sdk> (or /<version> when version-only)', () => {
        assert.equal(getSdkReferenceUrl('posthog-js'), '/docs/libraries/js/1.x.x')
        assert.equal(getSdkReferenceUrl('posthog-python'), '/docs/libraries/python')
        assert.equal(getSdkReferenceUrl('posthog-node'), '/docs/libraries/node')
        assert.equal(getSdkReferenceUrl('posthog-go'), '/docs/libraries/go')
        assert.equal(getSdkReferenceUrl('posthog-rust'), '/docs/libraries/rust')
        assert.equal(getSdkReferenceUrl('posthog-ios'), '/docs/libraries/ios')
        assert.equal(getSdkReferenceUrl('posthog-android'), '/docs/libraries/android')
        assert.equal(getSdkReferenceUrl('posthog-flutter'), '/docs/libraries/flutter')
        assert.equal(getSdkReferenceUrl('posthog-react-native'), '/docs/libraries/react-native')
    })

    test('routes remaining HogRef SDKs to /docs/references/<id>', () => {
        assert.equal(getSdkReferenceUrl('posthog-php'), '/docs/references/posthog-php')
    })

    test('skips migrated SDKs when computing legacy HogRef SDK IDs', () => {
        const legacyIds = getLegacyHogRefSdkIds(SUPPORTED_SDK_IDS)
        for (const migratedId of PUBLISHED_SDK_REFERENCES) {
            assert.equal(legacyIds.includes(migratedId), false, `${migratedId} must not be sourced from HogRef`)
        }
        assert.equal(legacyIds.includes('posthog-js'), false)
        assert.equal(legacyIds.includes('posthog-react-native'), false)
        assert.ok(legacyIds.includes('posthog-php'))
    })

    test('PUBLISHED_SDK_METADATA matches PUBLISHED_SDK_REFERENCES and resolves known logos', () => {
        assert.deepEqual(Object.keys(PUBLISHED_SDK_METADATA).sort(), [...PUBLISHED_SDK_REFERENCES].sort())
        for (const sdkId of PUBLISHED_SDK_REFERENCES) {
            const meta = PUBLISHED_SDK_METADATA[sdkId]
            assert.equal(meta.slug, sdkId.replace(/^posthog-/, ''))
            assert.ok(meta.logoKey in LOGOS, `Unknown logoKey ${meta.logoKey} for ${sdkId}`)
        }
    })
})

describe('vercel.json SDK reference redirects', () => {
    test('every relative redirect destination compiles with path-to-regexp@6.3.0 (no adjacent params)', () => {
        for (const redirect of vercelConfig.redirects) {
            if (/^https?:\/\//.test(redirect.destination)) continue
            const destPath = redirect.destination.split('?')[0].split('#')[0]
            assert.doesNotThrow(
                () => compile(destPath, { validate: false }),
                `Destination failed path-to-regexp compile: ${redirect.source} -> ${redirect.destination}`
            )
        }
    })

    test('keeps Vercel route count within the 2,048 limit', () => {
        const totalRoutes = vercelConfig.headers.length + vercelConfig.redirects.length + vercelConfig.rewrites.length
        assert.ok(totalRoutes <= 2048, `Route count ${totalRoutes} exceeds Vercel limit of 2,048`)
    })

    test('redirects /reference, legacy HogRef, prerelease subpaths, bare majors, and /docs/integrate in one hop for every published SDK', () => {
        const integrateCatchAllIndex = vercelConfig.redirects.findIndex(
            (r) => r.source === '/docs/integrate/(client|server)/:path*'
        )
        assert.ok(integrateCatchAllIndex >= 0, 'Expected legacy /docs/integrate/(client|server)/:path* catch-all')

        assert.equal(hasNoindexHeader('/docs/libraries/js/1.x.x'), false)
        assert.equal(hasNoindexHeader('/docs/libraries/python/7.x.x'), true)
        assert.equal(hasNoindexHeader('/docs/libraries/node/6.x.x'), true)

        for (const sdkId of PUBLISHED_SDK_REFERENCES) {
            const slug = sdkId.replace(/^posthog-/, '')
            const refUrl = getSdkReferenceUrl(sdkId)
            const isVersionOnly = Boolean(VERSION_ONLY_REFERENCE_SDKS[sdkId])

            // Canonical URLs and .md copies must serve directly without redirecting
            assert.equal(resolveFirstRedirect(`/docs/libraries/${slug}`), null)
            assert.equal(resolveFirstRedirect(refUrl), null)
            assert.equal(resolveFirstRedirect(`${refUrl}.md`), null)
            assert.equal(resolveFirstRedirect(`/docs/libraries/${slug}/1.x.x`), null)

            // Direct integrate rule must precede the catch-all
            const directIntegrateIndex = vercelConfig.redirects.findIndex(
                (r) => r.source === `/docs/integrate/:side(client|server)/${slug}:ext(\\.md)?`
            )
            assert.ok(
                directIntegrateIndex >= 0 && directIntegrateIndex < integrateCatchAllIndex,
                `Expected direct integrate redirect for ${slug} before legacy catch-all`
            )

            const cases: Array<[string, string]> = [
                ...(isVersionOnly
                    ? []
                    : [
                          [`/docs/libraries/${slug}/reference`, `/docs/libraries/${slug}`],
                          [`/docs/libraries/${slug}/reference.md`, `/docs/libraries/${slug}.md`] as [string, string],
                      ]),
                [`/docs/libraries/${slug}/1`, `/docs/libraries/${slug}/1.x.x`],
                [`/docs/libraries/${slug}/1.md`, `/docs/libraries/${slug}/1.x.x.md`],
                [`/docs/references/${sdkId}`, refUrl],
                [`/docs/references/${sdkId}.md`, `${refUrl}.md`],
                [`/docs/references/${sdkId}/types/Config`, refUrl],
                [`/docs/references/${sdkId}/types/Config.md`, `${refUrl}.md`],
                [`/docs/references/${sdkId}-1.0.0`, refUrl],
                [`/docs/references/${sdkId}-1.0.0.md`, `${refUrl}.md`],
                [`/docs/references/${sdkId}-1.0.0-beta.1/types/Config`, refUrl],
                [`/docs/references/${sdkId}-1.0.0-beta.1/types/Config.md`, `${refUrl}.md`],
                [`/docs/integrate/server/${slug}`, `/docs/libraries/${slug}`],
                [`/docs/integrate/client/${slug}.md`, `/docs/libraries/${slug}.md`],
            ]

            for (const [source, expectedDest] of cases) {
                const hit = resolveFirstRedirect(source)
                assert.ok(hit, `Expected redirect for ${source}`)
                assert.equal(hit.destination, expectedDest, `Wrong destination for ${source}`)
                assert.equal(hit.statusCode, 301, `Expected 301 for ${source}`)
                assert.equal(resolveFirstRedirect(hit.destination), null, `Multi-hop redirect for ${source}`)
            }
        }

        assert.equal(resolveFirstRedirect('/docs/libraries/js/usage'), null)
        assert.equal(resolveFirstRedirect('/docs/libraries/js/usage.md'), null)

        for (const [source, expectedDest] of [
            ['/docs/libraries/ios/usage', '/docs/libraries/ios'],
            ['/docs/libraries/ios/usage.md', '/docs/libraries/ios.md'],
            ['/docs/libraries/ios/configuration', '/docs/libraries/ios'],
            ['/docs/libraries/ios/configuration.md', '/docs/libraries/ios.md'],
            ['/docs/libraries/js/reference', '/docs/libraries/js/1.x.x'],
            ['/docs/libraries/js/reference.md', '/docs/libraries/js/1.x.x.md'],
            ['/docs/libraries/js/features', '/docs/libraries/js/usage'],
            ['/docs/libraries/js/features.md', '/docs/libraries/js/usage.md'],
            ['/docs/libraries/js/snippet-versioning', '/docs/libraries/js/config'],
            ['/docs/libraries/js/snippet-versioning.md', '/docs/libraries/js/config.md'],
            ['/docs/libraries/js/types', '/docs/libraries/js'],
            ['/docs/libraries/js/types.md', '/docs/libraries/js.md'],
            ['/docs/references/posthog-js/types/PostHogConfig', '/docs/libraries/js/1.x.x'],
            ['/docs/references/posthog-js/types/PostHogConfig.md', '/docs/libraries/js/1.x.x.md'],
            ['/docs/references/posthog-js/types/Survey', '/docs/libraries/js/1.x.x'],
            ['/docs/references/posthog-js/types/Survey.md', '/docs/libraries/js/1.x.x.md'],
        ] as const) {
            const hit = resolveFirstRedirect(source)
            assert.ok(hit, `Expected redirect for ${source}`)
            assert.equal(hit.destination, expectedDest, `Wrong destination for ${source}`)
            assert.equal(hit.statusCode, 301, `Expected 301 for ${source}`)
            assert.equal(resolveFirstRedirect(hit.destination), null, `Multi-hop redirect for ${source}`)
        }
    })
})

describe('safeReferenceAnchorId and unwrapSanitizedAnchorId', () => {
    test('preserves retired JS doc bookmark anchors while guarding reserved globals', () => {
        for (const id of [
            'installation',
            'capturing-events',
            'track-across-marketing-website--app',
            'supported-pins',
            'opt-out-of-data-capture',
        ]) {
            assert.equal(unwrapSanitizedAnchorId(`user-content-${id}`), id)
        }
        assert.equal(safeReferenceAnchorId('posthog'), 'posthog-heading')
        assert.equal(unwrapSanitizedAnchorId('user-content-posthog'), 'posthog-heading')
        assert.equal(unwrapSanitizedAnchorId('installation'), null)
        assert.equal(unwrapSanitizedAnchorId('user-content-Bad!Id'), null)
    })
})
