import sdkMarkdownReferences from '../../gatsby/sdkMarkdownReferences.js'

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
