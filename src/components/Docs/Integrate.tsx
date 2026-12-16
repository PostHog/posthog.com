import React from 'react'
import { graphql, useStaticQuery } from 'gatsby'
import List from 'components/List'
import { getLogo } from '../../constants/logos'
import { PUBLISHED_SDK_LIST } from 'lib/sdkReferences'

type LibraryNode = {
    fields: {
        slug: string
    }
    frontmatter: {
        title: string
        platformLogo?: string
        icon?: {
            publicURL: string
        }
        features: LibraryFeatures | null
    }
}

type FrameworkNode = {
    fields: {
        slug: string
    }
    frontmatter: {
        title: string
        sidebarTitle?: string
        platformLogo?: string
        icon?: {
            publicURL: string
        }
    }
}

type LibraryFeatures = {
    eventCapture: boolean
    autoCapture: boolean
    featureFlags: boolean
    groupAnalytics: boolean
    sessionRecording: boolean
    userIdentification: boolean
    surveys: boolean
    aiObservability: boolean
    errorTracking: boolean
}

type LibraryData = {
    sdks: {
        nodes: LibraryNode[]
    }
    frameworks: {
        nodes: FrameworkNode[]
    }
}

// These SDKs' docs are their generated references, which carry no frontmatter, so they're listed here.
const REFERENCE_SDKS = PUBLISHED_SDK_LIST.map((sdk) => ({
    label: sdk.label,
    url: `/docs/libraries/${sdk.slug}`,
    image: getLogo(sdk.logoKey),
}))

export type InstallGuide = { label: string; url: string; image?: string }

// The library and framework install guides, as the Libraries and Framework guides lists show them.
export const useInstallGuides = (): { sdks: InstallGuide[]; frameworks: InstallGuide[] } => {
    const { sdks, frameworks } = useStaticQuery<LibraryData>(query)
    return {
        sdks: [
            ...sdks.nodes.map(({ fields: { slug }, frontmatter: { title, platformLogo, icon } }) => ({
                label: title,
                url: slug,
                image: platformLogo ? getLogo(platformLogo) : icon?.publicURL,
            })),
            ...REFERENCE_SDKS,
        ],
        frameworks: frameworks.nodes.map(
            ({ fields: { slug }, frontmatter: { title, sidebarTitle, platformLogo, icon } }) => ({
                label: sidebarTitle || title,
                url: slug,
                image: platformLogo ? getLogo(platformLogo) : icon?.publicURL,
            })
        ),
    }
}

export const SDKs = () => {
    const { sdks } = useInstallGuides()
    return <List className="grid @sm:grid-cols-2 @xl:grid-cols-3" items={sdks} />
}

export const Frameworks = () => {
    const { frameworks } = useInstallGuides()
    return <List className="grid @sm:grid-cols-2 @xl:grid-cols-3" items={frameworks} />
}

const query = graphql`
    {
        sdks: allMdx(
            filter: {
                fields: {
                    slug: {
                        in: [
                            "/docs/libraries/elixir"
                            "/docs/libraries/java"
                            "/docs/libraries/kmp"
                            "/docs/libraries/php"
                            "/docs/libraries/react"
                            "/docs/libraries/roblox"
                            "/docs/libraries/ruby"
                            "/docs/libraries/unity"
                        ]
                    }
                }
            }
            sort: { fields: fields___pageViews, order: DESC }
        ) {
            nodes {
                ...sdk
            }
        }
        frameworks: allMdx(
            filter: {
                fields: {
                    slug: {
                        in: [
                            "/docs/libraries/angular"
                            "/docs/libraries/astro"
                            "/docs/libraries/bubble"
                            "/docs/libraries/discord"
                            "/docs/libraries/django"
                            "/docs/libraries/docusaurus"
                            "/docs/libraries/flask"
                            "/docs/libraries/framer"
                            "/docs/libraries/gatsby"
                            "/docs/libraries/github"
                            "/docs/libraries/google-tag-manager"
                            "/docs/libraries/laravel-php"
                            "/docs/libraries/laravel-rs"
                            "/docs/libraries/next-js"
                            "/docs/libraries/nuxt-js"
                            "/docs/libraries/phoenix"
                            "/docs/libraries/remix"
                            "/docs/libraries/retool"
                            "/docs/libraries/rudderstack"
                            "/docs/libraries/segment"
                            "/docs/libraries/slack"
                            "/docs/libraries/shopify"
                            "/docs/libraries/svelte"
                            "/docs/libraries/vue-js"
                            "/docs/libraries/webflow"
                            "/docs/libraries/woocommerce"
                            "/docs/libraries/wordpress"
                        ]
                    }
                }
            }
            sort: { fields: slug, order: ASC }
        ) {
            nodes {
                ...framework
            }
        }
    }

    fragment framework on Mdx {
        fields {
            slug
        }
        frontmatter {
            title
            sidebarTitle
            platformLogo
            icon {
                publicURL
            }
        }
    }

    fragment sdk on Mdx {
        fields {
            slug
        }
        frontmatter {
            title
            platformLogo
            icon {
                publicURL
            }
            features {
                eventCapture
                userIdentification
                autoCapture
                sessionRecording
                featureFlags
                groupAnalytics
                surveys
                aiObservability
                errorTracking
            }
        }
    }
`
