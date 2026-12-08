import sdkMarkdownReferences from '../../../gatsby/sdkMarkdownReferences.js'

export const SDK_LANGUAGE_BY_ID = {
    'posthog-js': 'ts',
    'posthog-python': 'python',
    'posthog-php': 'php',
    'posthog-ruby': 'ruby',
    'posthog-go': 'go',
    'posthog-java': 'java',
    'posthog-node': 'node',
    'posthog-ios': 'swift',
    'posthog-android': 'java',
    'posthog-react-native': 'react-native',
    'posthog-flutter': 'flutter',
} as const

export type SupportedSdkId = keyof typeof SDK_LANGUAGE_BY_ID

export const SUPPORTED_SDK_IDS = Object.keys(SDK_LANGUAGE_BY_ID) as SupportedSdkId[]

/** SDKs whose reference is served at `/docs/libraries/<slug>` (or `/docs/libraries/<slug>/reference`) instead of `/docs/references/<id>`. */
export const LIBRARY_REFERENCE_SDK_IDS: readonly string[] = sdkMarkdownReferences.PUBLISHED_SDK_REFERENCES

/** SDKs whose generated reference lives at `/docs/libraries/<slug>/<version>` because `/docs/libraries/<slug>` stays a human Setup page. */
export const VERSION_ONLY_REFERENCE_SDKS: Readonly<Record<string, string>> =
    sdkMarkdownReferences.VERSION_ONLY_REFERENCE_SDKS

export const getSdkReferenceUrl = (sdkId: string): string => {
    if (!LIBRARY_REFERENCE_SDK_IDS.includes(sdkId)) return `/docs/references/${sdkId}`
    const slug = sdkId.replace(/^posthog-/, '')
    const versionPage = VERSION_ONLY_REFERENCE_SDKS[sdkId]
    return versionPage ? `/docs/libraries/${slug}/${versionPage}` : `/docs/libraries/${slug}`
}

export const getLanguageFromSdkId = (sdkId: string): string =>
    (SDK_LANGUAGE_BY_ID as Record<string, string>)[sdkId] ?? 'ts'

export type PublishedSdkFeatures = {
    eventCapture: boolean
    autoCapture?: boolean
    featureFlags: boolean
    groupAnalytics: boolean
    sessionRecording?: boolean
    userIdentification: boolean
    surveys?: boolean
    aiObservability?: boolean
    errorTracking?: boolean
    logs?: boolean
    tracing?: boolean
}

export type PublishedSdkMeta = {
    slug: string
    label: string
    logoKey: string
    features: PublishedSdkFeatures
}

const SERVER_FEATURES: PublishedSdkFeatures = {
    eventCapture: true,
    userIdentification: true,
    featureFlags: true,
    groupAnalytics: true,
    errorTracking: true,
}

const CLIENT_FEATURES: PublishedSdkFeatures = {
    ...SERVER_FEATURES,
    autoCapture: true,
    sessionRecording: true,
    logs: true,
}

/** Metadata for SDKs whose reference page is generated from Strapi and carries no MDX frontmatter. */
export const PUBLISHED_SDK_METADATA: Record<string, PublishedSdkMeta> = {
    'posthog-js': {
        slug: 'js',
        label: 'JavaScript web',
        logoKey: 'javascript',
        features: { ...CLIENT_FEATURES, surveys: true },
    },
    'posthog-node': {
        slug: 'node',
        label: 'Node.js',
        logoKey: 'nodejs',
        features: { ...SERVER_FEATURES, tracing: true },
    },
    'posthog-python': {
        slug: 'python',
        label: 'Python',
        logoKey: 'python',
        features: { ...SERVER_FEATURES, tracing: true },
    },
    'posthog-go': { slug: 'go', label: 'Go', logoKey: 'go', features: SERVER_FEATURES },
    'posthog-rust': { slug: 'rust', label: 'Rust', logoKey: 'rust', features: SERVER_FEATURES },
    'posthog-ios': { slug: 'ios', label: 'iOS', logoKey: 'ios', features: CLIENT_FEATURES },
    'posthog-android': { slug: 'android', label: 'Android', logoKey: 'android', features: CLIENT_FEATURES },
    'posthog-flutter': {
        slug: 'flutter',
        label: 'Flutter',
        logoKey: 'flutter',
        features: { ...CLIENT_FEATURES, autoCapture: false, surveys: true },
    },
    'posthog-react-native': {
        slug: 'react-native',
        label: 'React Native',
        logoKey: 'reactNative',
        features: { ...CLIENT_FEATURES, surveys: true },
    },
}

export const PUBLISHED_SDK_LIST: PublishedSdkMeta[] = Object.values(PUBLISHED_SDK_METADATA)

/** The pinned `latest` row carries this in `info.version` instead of a semver. */
export const VERSION_PLACEHOLDER = '<version>'

/** True for the pinned `latest` row, which is served at the unversioned URL. */
export const isLatestVersion = (version?: string): boolean => Boolean(version?.includes('latest'))

export const hasConcreteVersion = (version?: string): boolean => Boolean(version) && version !== VERSION_PLACEHOLDER

/**
 * A type only gets a page when it has properties or an example — link allowlists must match.
 * The literal `"null"` id is excluded too, or TypeLink emits a /types/null link to a page that
 * is never created.
 */
export const typeHasPage = (type?: { id?: string; properties?: unknown; example?: unknown }): boolean =>
    Boolean(type?.id && type.id !== 'null' && (type.properties || type.example))

/**
 * Split a versioned SDK reference slug into its SDK and version.
 *
 * `posthog-python-7.26.0` -> `{ sdk: 'posthog-python', version: '7.26.0' }`
 *
 * Returns null for an unversioned or unrecognized slug, so callers can tell "no version asked
 * for" from "a version that is no longer published".
 */
export const parseVersionedReferenceSlug = (slug: string): { sdk: string; version: string } | null => {
    const trimmed = slug.replace(/^\/docs\/references\//, '').replace(/\.md$/, '')
    // Longest id first, or `posthog-react-native-1.2.3` resolves to `posthog-react`.
    const knownSdkIds = Array.from(new Set([...SUPPORTED_SDK_IDS, ...LIBRARY_REFERENCE_SDK_IDS]))
    const sdk = knownSdkIds.sort((a, b) => b.length - a.length).find((id) => trimmed.startsWith(`${id}-`))
    if (!sdk) return null
    const version = trimmed.slice(sdk.length + 1).split('/')[0]
    return version ? { sdk, version } : null
}

// A browser makes each element ID a global when no script has defined it, so a heading with the ID
// `posthog` replaces `window.posthog` when posthog-js doesn't load, and the site's calls to it crash.
const RESERVED_ANCHOR_IDS = new Set(['posthog'])

/** Guards an SDK reference element ID against global DOM clobbering. */
export const safeReferenceAnchorId = (id: string): string => (RESERVED_ANCHOR_IDS.has(id) ? `${id}-heading` : id)

/** Unwraps safe lowercase `user-content-<id>` attributes produced by rehype-sanitize for preserved bookmark anchors. */
export const unwrapSanitizedAnchorId = (id: unknown): string | null => {
    if (typeof id !== 'string' || !id.startsWith('user-content-')) return null
    const raw = id.slice('user-content-'.length)
    return /^[a-z0-9][a-z0-9_-]*$/.test(raw) ? safeReferenceAnchorId(raw) : null
}
