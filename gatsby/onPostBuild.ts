import path from 'path'
import fs from 'fs'

import { BuildArgs, GatsbyNode } from 'gatsby'
import {
    generateRawMarkdownPages,
    generateApiSpecMarkdown,
    generateOpenApiSpec,
    generateChangelogMd,
    generateLlmsTxt,
    generatePricingMd,
    generatePlatformMd,
    generateProductPagesMarkdown,
    generateMcpMd,
    generateSlackMd,
    generateCliMd,
    generateScaleMd,
} from './rawMarkdownUtils'
import { MARKDOWN_CONTENT_PATHS } from '../src/constants'
import { syncStandardSiteDocuments } from './standardSite'

const getMarkdownPagePaths = async (graphql: BuildArgs['graphql']) => {
    const markdownPathsRegex = `/^/(${MARKDOWN_CONTENT_PATHS.map((p) => p.replace('/', '')).join('|')})/`
    const { data, errors } = await graphql<{
        allMdx: { nodes: Array<{ id: string; fields: { slug: string } }> }
        allSdkMarkdownReference: { nodes: Array<{ id: string; slug: string }> }
        allSitePage: { nodes: Array<{ path: string; searchContentId: string | null }> }
    }>(`
        query {
            allMdx(filter: { fields: { slug: { regex: "${markdownPathsRegex}" } } }) {
                nodes {
                    id
                    fields {
                        slug
                    }
                }
            }
            allSdkMarkdownReference {
                nodes {
                    id
                    slug
                }
            }
            allSitePage {
                nodes {
                    path
                    searchContentId
                }
            }
        }
    `)
    if (errors || !data) throw errors ?? new Error('Missing Markdown page data')

    const slugById = new Map<string, string>()
    for (const { id, fields } of data.allMdx.nodes) slugById.set(id, fields.slug)
    for (const { id, slug } of data.allSdkMarkdownReference.nodes) slugById.set(id, slug)

    const pathBySlug = new Map<string, string>()
    for (const { path, searchContentId } of data.allSitePage.nodes) {
        const slug = searchContentId && slugById.get(searchContentId)
        if (slug) pathBySlug.set(slug, path)
    }
    return Array.from(slugById.values()).flatMap((slug) => pathBySlug.get(slug) ?? [])
}

const generateMarkdownArtifacts = async (graphql: BuildArgs['graphql']) => {
    // Generate API spec markdown files first
    try {
        const openApiSpecUrl = process.env.POSTHOG_OPEN_API_SPEC_URL || 'https://app.posthog.com/api/schema/'
        const spec = await fetch(openApiSpecUrl, {
            headers: {
                Accept: 'application/json',
            },
        }).then((res) => res.json())

        generateOpenApiSpec(spec)
        generateApiSpecMarkdown(spec)
    } catch (error) {
        console.error('Failed to generate API spec markdown:', error)
    }

    // Generate pricing.md from billing API data. llms.txt and the product .md pages state the free tiers from it too.
    let billingProducts: any[] = []
    try {
        const billingUrl = `${process.env.BILLING_SERVICE_URL}/api/products-v2?display_friendly=true`
        const billingData = await fetch(billingUrl, {
            headers: { 'Content-Type': 'application/json' },
        }).then((res) => res.json())
        billingProducts = billingData.products
        generatePricingMd(billingProducts)
    } catch (error) {
        console.error('Failed to generate pricing.md:', error)
    }

    const pagePaths = await getMarkdownPagePaths(graphql)
    const filteredPages = await generateRawMarkdownPages(pagePaths)
    // Include product documentation and learning pages, excluding the handbook.
    const docsPages = filteredPages.filter((page) => /^\/(docs|learn)\//.test(page.slug))
    if (docsPages.length === 0) throw new Error('No documentation or learning pages were exported to Markdown')
    // Comparison pages get their own llms.txt section, for agents asked how PostHog compares with other tools.
    const comparePages = filteredPages.filter((page) => page.slug.startsWith('/compare/'))
    generateLlmsTxt(docsPages, comparePages, billingProducts)

    // Generate the self-driving platform overview + per-product markdown for LLMs/agents
    generatePlatformMd()
    generateProductPagesMarkdown(billingProducts)
    generateMcpMd()
    generateSlackMd()
    generateCliMd()
    generateScaleMd()

    // Generate changelog.md (+ per-year archives) from build-time Roadmap nodes for LLMs/agents.
    // The /changelog page renders a virtualized UI, so the HTML-scrape path can't cover it.
    try {
        const changelogQuery = (await graphql(`
            query {
                allRoadmap(
                    filter: { complete: { eq: true }, date: { ne: null } }
                    sort: { fields: date, order: DESC }
                ) {
                    nodes {
                        strapiID
                        title
                        description
                        date
                        cta {
                            label
                            url
                        }
                        teams {
                            data {
                                attributes {
                                    name
                                }
                            }
                        }
                        topic {
                            data {
                                attributes {
                                    label
                                    slug
                                }
                            }
                        }
                    }
                }
                allChangelogVideo(sort: { fields: publishedAt, order: DESC }) {
                    nodes {
                        videoId
                        publishedAt
                        title
                    }
                }
            }
        `)) as {
            data?: {
                allRoadmap?: { nodes: any[] }
                allChangelogVideo?: { nodes: any[] }
            }
        }
        generateChangelogMd(
            changelogQuery.data?.allRoadmap?.nodes || [],
            changelogQuery.data?.allChangelogVideo?.nodes || []
        )
    } catch (error) {
        console.error('Failed to generate changelog markdown:', error)
    }
}

export const onPostBuild: GatsbyNode['onPostBuild'] = async ({ graphql }) => {
    if (process.env.GATSBY_MINIMAL === 'true') return

    await generateMarkdownArtifacts(graphql)

    // Publish/update Standard.site document records for blog posts.
    // Self-gates on env (STANDARD_SITE_SYNC) and BSKY_APP_PASSWORD; safe no-op otherwise.
    await syncStandardSiteDocuments(graphql)

    // Strapi sync + OG image generation run in GitHub Actions from this JSON.
    const { data } = await graphql(`
        query {
            allRoadmap(filter: { complete: { ne: false } }) {
                nodes {
                    title
                    description
                    date
                    cta {
                        url
                        label
                    }
                    media {
                        data {
                            attributes {
                                url
                            }
                        }
                    }
                }
            }
            allMDXPosts: allMdx(
                filter: {
                    fields: {
                        slug: {
                            regex: "/^/blog|^/compare|^/tutorials|^/customers|^/spotlight|^/founders|^/product-engineers|^/features|^/newsletter/"
                        }
                    }
                    frontmatter: { date: { ne: null } }
                }
            ) {
                nodes {
                    parent {
                        ... on File {
                            relativePath
                        }
                    }
                    fields {
                        slug
                    }
                    frontmatter {
                        title
                        date
                        category
                        tags
                        authorData {
                            name
                        }
                        featuredImage {
                            publicURL
                            childImageSharp {
                                gatsbyImageData(width: 650, height: 350)
                            }
                        }
                        authorData {
                            profile_id
                        }
                        crosspost
                        hideFromIndex
                    }
                    excerpt(pruneLength: 250)
                }
            }
            blog: allMdx(
                filter: { fields: { slug: { regex: "/^/blog|^/spotlight|^/founders|^/product-engineers/" } } }
            ) {
                nodes {
                    fields {
                        slug
                    }
                    frontmatter {
                        title
                        ogImage
                        featuredImage {
                            publicURL
                        }
                        authorData {
                            name
                            role
                            profile {
                                avatar {
                                    url
                                }
                            }
                        }
                    }
                }
            }
            docsHandbook: allMdx(filter: { fields: { slug: { regex: "/^/handbook|^/docs/" } } }) {
                nodes {
                    fields {
                        slug
                        contributors {
                            username
                            avatar
                        }
                    }
                    frontmatter {
                        title
                        description
                        showTitle
                        hideAnchor
                        hideLastUpdated
                        availability {
                            free
                            selfServe
                            enterprise
                        }
                    }
                    parent {
                        ... on File {
                            fields {
                                lastUpdated: gitLogLatestDate(formatString: "MMM D, YYYY")
                            }
                        }
                    }
                    timeToRead
                    excerpt(pruneLength: 500)
                }
            }
            tutorials: allMdx(filter: { fields: { slug: { regex: "/^/tutorials/" } } }) {
                nodes {
                    fields {
                        slug
                    }
                    frontmatter {
                        featuredImage {
                            publicURL
                        }
                    }
                }
            }
            careers: allAshbyJobPosting(filter: { isListed: { eq: true } }) {
                nodes {
                    title
                    fields {
                        slug
                    }
                    parent {
                        ... on AshbyJob {
                            customFields {
                                title
                                value
                            }
                        }
                    }
                }
            }
        }
    `)

    if (!data) {
        throw new Error('Failed to query post-build data')
    }

    data.careers.nodes = data.careers.nodes.map((job) => ({
        ...job,
        parent: job.parent
            ? {
                  customFields: (job.parent.customFields || []).filter(({ title }) =>
                      ['Timezone(s)', 'Salary'].includes(title)
                  ),
              }
            : null,
    }))

    const outPath = path.resolve(__dirname, '../public/post-build-data.json')
    fs.writeFileSync(outPath, JSON.stringify(data))
    console.log(`Wrote post-build data to ${outPath}`)
}
