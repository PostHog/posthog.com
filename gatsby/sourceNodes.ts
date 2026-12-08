import { GatsbyNode } from 'gatsby'

import qs from 'qs'
import { ApiInfoModel, MenuBuilder, OpenAPIParser } from 'redoc'
import type {
    MetaobjectsCollection,
    MetaobjectsReferencesEdge,
    MetaobjectsResponseData,
} from '../src/templates/merch/types'
import { SUPPORTED_SDK_IDS } from '../src/components/SdkReferences/utils'
import { getLegacyHogRefSdkIds } from './sdkMarkdownReferences'
import { tools } from '../src/data/tools'
import dayjs from 'dayjs'
import { fetchMCPToolDefinitions } from './utils/fetchMCPTools'
import { fetchScaleData } from './utils/scaleData'
import { QUESTIONS_TOPIC_SLUG } from '../src/components/Forum/questionTags'

const DEFAULT_CHANGELOG_PLAYLIST_ID = 'PLnOY1RYHjDfxcuWI_L1xwuhoXAsxR59VL'

type ChangelogPlaylistVideo = {
    videoId: string
    publishedAt: string
    title: string
}

const fetchChangelogPlaylistVideos = async (): Promise<ChangelogPlaylistVideo[]> => {
    const apiKey = process.env.YOUTUBE_API_KEY_CHANGELOG
    if (!apiKey) {
        console.warn('YOUTUBE_API_KEY_CHANGELOG not set. Skipping changelog playlist ingestion.')
        return []
    }

    const playlistId = process.env.CHANGELOG_YOUTUBE_PLAYLIST_ID || DEFAULT_CHANGELOG_PLAYLIST_ID
    if (!playlistId) {
        console.warn('No playlist ID provided for changelog videos. Set CHANGELOG_YOUTUBE_PLAYLIST_ID.')
        return []
    }

    try {
        const playlistItems: Array<{ videoId: string; position: number }> = []
        let nextPageToken: string | undefined

        do {
            const params = new URLSearchParams({
                part: 'snippet,contentDetails',
                playlistId,
                maxResults: '50',
                key: apiKey,
            })
            if (nextPageToken) {
                params.set('pageToken', nextPageToken)
            }

            const response = await fetch(
                `https://www.googleapis.com/youtube/v3/playlistItems?${params.toString()}`
            ).then((res) => res.json())

            if (!response.items) {
                console.warn('Unexpected response while fetching changelog playlist items', response)
                break
            }

            response.items.forEach((item: any) => {
                const videoId = item?.contentDetails?.videoId || item?.snippet?.resourceId?.videoId
                if (videoId) {
                    playlistItems.push({
                        videoId,
                        position: typeof item?.snippet?.position === 'number' ? item.snippet.position : 0,
                    })
                }
            })

            nextPageToken = response.nextPageToken
        } while (nextPageToken)

        if (playlistItems.length === 0) {
            return []
        }

        const videoDetailsMap: Record<string, ChangelogPlaylistVideo> = {}
        const chunkSize = 50
        for (let i = 0; i < playlistItems.length; i += chunkSize) {
            const chunk = playlistItems.slice(i, i + chunkSize)
            const idsParam = chunk.map((item) => item.videoId).join(',')
            const params = new URLSearchParams({
                part: 'snippet,contentDetails',
                id: idsParam,
                key: apiKey,
                maxResults: '50',
            })
            const response = await fetch(`https://www.googleapis.com/youtube/v3/videos?${params.toString()}`).then(
                (res) => res.json()
            )

            if (!response.items) {
                continue
            }

            response.items.forEach((item: any) => {
                const videoId = item?.id
                if (!videoId) return
                const snippet = item?.snippet
                if (!snippet?.publishedAt) return

                // Filter out Shorts (videos ≤60 seconds)
                const duration = item?.contentDetails?.duration
                if (duration) {
                    const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
                    if (match) {
                        const hours = parseInt(match[1] || '0', 10)
                        const minutes = parseInt(match[2] || '0', 10)
                        const seconds = parseInt(match[3] || '0', 10)
                        const totalSeconds = hours * 3600 + minutes * 60 + seconds
                        if (totalSeconds <= 60) {
                            return // Skip Shorts
                        }
                    }
                }

                videoDetailsMap[videoId] = {
                    videoId,
                    publishedAt: snippet.publishedAt,
                    title: snippet.title,
                }
            })
        }

        return Object.values(videoDetailsMap).sort(
            (a, b) => dayjs(b.publishedAt).valueOf() - dayjs(a.publishedAt).valueOf()
        )
    } catch (error) {
        console.warn('Failed to fetch changelog playlist videos', error)
        return []
    }
}

const findAllReferencedSchemas = (items: any[], allSchemas: Record<string, any>): Record<string, any> => {
    const collected = new Set<string>()

    const collect = (obj: any) => {
        if (typeof obj !== 'object' || !obj) return
        if (obj['$ref']?.startsWith('#/components/schemas/')) {
            const name = obj['$ref'].replace('#/components/schemas/', '')
            if (!collected.has(name) && allSchemas[name]) {
                collected.add(name)
                collect(allSchemas[name])
            }
        }
        Object.values(obj).forEach(collect)
    }

    items.forEach((item) => collect(item.operationSpec))

    return {
        schemas: Object.fromEntries([...collected].map((name) => [name, allSchemas[name]])),
    }
}

export const sourceNodes: GatsbyNode['sourceNodes'] = async ({ actions, createContentDigest, createNodeId }) => {
    const { createNode } = actions

    // Canonical MCP tool definitions from the PostHog monorepo, rendered on docs pages
    // (e.g. /docs/ai-observability/surfaces/mcp). Failure degrades to an empty list, never a broken build.
    try {
        const mcpTools = await fetchMCPToolDefinitions(process.env.GATSBY_POSTHOG_BRANCH || 'master')
        Object.entries(mcpTools).forEach(([name, tool]) => {
            createNode({
                id: createNodeId(`mcp-tool-${name}`),
                name,
                title: tool?.title || name,
                summary: tool?.summary || '',
                category: tool?.category || '',
                feature: tool?.feature || '',
                internal: {
                    type: 'McpTool',
                    contentDigest: createContentDigest({ name, ...tool }),
                },
            })
        })
    } catch (err) {
        console.warn('Failed to source MCP tool definitions:', err)
    }

    const openApiSpecUrl = process.env.POSTHOG_OPEN_API_SPEC_URL || 'https://app.posthog.com/api/schema/'
    const spec = await fetch(openApiSpecUrl, {
        headers: {
            Accept: 'application/json',
        },
    }).then((res) => res.json())

    const parser = new OpenAPIParser(spec)
    const menu = MenuBuilder.buildStructure(parser, {} as any)

    const allSchemas = spec.components?.schemas || {}

    let all_endpoints = menu[menu.length - 1]['items'] // all grouped endpoints
    const maxEndpointItems = 20
    all_endpoints = all_endpoints.flatMap((endpoint) => {
        if (endpoint.items.length > maxEndpointItems) {
            const chunks = []
            for (let i = 0; i < endpoint.items.length; i += maxEndpointItems) {
                const pos = Math.floor(i / maxEndpointItems)
                const next = i + maxEndpointItems < endpoint.items.length && `${endpoint.name}-${pos + 2}`
                const name = pos === 0 ? endpoint.name : `${endpoint.name}-${pos + 1}`
                const previous = pos === 0 ? null : pos === 1 ? endpoint.name : `${endpoint.name}-${pos}`
                const chunk = {
                    ...endpoint,
                    name,
                    items: endpoint.items.slice(i, i + maxEndpointItems),
                    next,
                    previous,
                }
                chunks.push(chunk)
            }
            return chunks
        }
        return endpoint
    })
    all_endpoints.forEach((endpoint) => {
        const components = findAllReferencedSchemas(endpoint.items, allSchemas)

        const node = {
            id: createNodeId(`api_endpoint-${endpoint.name}`),
            internal: {
                type: `api_endpoint`,
                contentDigest: createContentDigest({
                    items: endpoint.items,
                }),
            },
            items: JSON.stringify(endpoint.items.map((item) => item.operationSpec)),
            components: JSON.stringify(components),
            url: '/docs/api/' + endpoint.name.replace(/_/g, '-'),
            name: endpoint.name,
            nextURL: endpoint.next ? '/docs/api/' + endpoint.next.replace(/_/g, '-') : null,
            previousURL: (endpoint as any).previous
                ? '/docs/api/' + (endpoint as any).previous.replace(/_/g, '-')
                : null,
        }
        createNode(node)
    })

    // --- Begin parallel sourcing of independent data ---
    const sourceProductUsageStats = async () => {
        if (!process.env.POSTHOG_APP_API_KEY) return

        try {
            const res = await fetch(
                'https://us.posthog.com/api/environments/2/endpoints/product_active_usage_30d/run',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${process.env.POSTHOG_APP_API_KEY}`,
                    },
                    body: JSON.stringify({}),
                }
            )
            if (res.status !== 200) {
                console.error('Failed to fetch product_active_usage_30d endpoint:', res.status)
                return
            }
            const body: any = await res.json()
            const columns: string[] = body.columns || []
            const productIdx = columns.indexOf('product')
            const usersIdx = columns.indexOf('unique_users')
            const orgsIdx = columns.indexOf('unique_orgs')
            const rows: any[][] = body.results || []
            rows.forEach((row) => {
                const product = row[productIdx]
                if (!product) return
                const data = {
                    product,
                    unique_users: row[usersIdx] ?? null,
                    unique_orgs: row[orgsIdx] ?? null,
                }
                createNode({
                    id: createNodeId(`product-usage-stats-30d-${product}`),
                    parent: null,
                    children: [],
                    internal: {
                        type: 'ProductUsageStats',
                        contentDigest: createContentDigest(data),
                    },
                    ...data,
                })
            })
        } catch (err) {
            console.error('Error fetching product_active_usage_30d endpoint:', err)
        }
    }

    const fetchLeaderboardRows = async (name: string, limit?: number): Promise<Record<string, unknown>[]> => {
        const endpointUrl = `https://us.posthog.com/api/environments/2/endpoints/${name}`
        const res = await fetch(`${endpointUrl}/run`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${process.env.POSTHOG_APP_API_KEY}`,
            },
            body: JSON.stringify({ limit }),
        })
        if (res.status !== 200) throw new Error(`${name} returned ${res.status}`)
        const body: { hasMore?: boolean; columns?: string[]; results?: unknown[][] } = await res.json()
        if (body.hasMore) throw new Error(`${name} returned an incomplete result`)
        const columns: string[] = body.columns || []
        return (body.results || []).map((row: unknown[]) =>
            Object.fromEntries(columns.map((column, i) => [column, row[i]]))
        )
    }

    const sourceAIAdoption = async () => {
        if (!process.env.POSTHOG_APP_API_KEY) return
        try {
            // The saved query sets its own LIMIT. An Endpoint limit override fails to parse this query.
            const rows = await fetchLeaderboardRows('ai_adoption_public_leaderboard_monthly')
            const series = rows.map(({ facet, label, points }) => {
                if (
                    !['model', 'lab', 'framework', 'provider_diversity', 'coverage'].includes(String(facet)) ||
                    typeof label !== 'string' ||
                    !label.trim() ||
                    !Array.isArray(points)
                ) {
                    throw new Error('Invalid monthly leaderboard series')
                }
                return {
                    facet,
                    label,
                    points: points.map((point) => {
                        if (!Array.isArray(point) || point.length !== 2)
                            throw new Error('Invalid monthly leaderboard point')
                        const [month, share] = point
                        if (
                            typeof month !== 'string' ||
                            !/^\d{4}-(0[1-9]|1[0-2])-01$/.test(month) ||
                            !(
                                share === null ||
                                (typeof share === 'number' && Number.isFinite(share) && share >= 0 && share <= 100)
                            )
                        ) {
                            throw new Error('Invalid monthly leaderboard value')
                        }
                        return { month, share }
                    }),
                }
            })
            createNode({
                id: createNodeId('ai-adoption-leaderboard'),
                parent: null,
                children: [],
                series,
                internal: { type: 'AIAdoptionReport', contentDigest: createContentDigest(series) },
            })
        } catch (err) {
            console.warn('Could not load the AI adoption leaderboard:', err)
        }
    }

    const sourceMCPLeaderboard = async () => {
        if (!process.env.POSTHOG_APP_API_KEY) return

        // The page charts these weekly facets over time, and every daily facet. It shows every other weekly
        // facet for the latest week only, so older weeks of those facets would only add weight to the page data.
        // The model and client lists also compare with the week before, so they keep that week too.
        const historyFacets = new Set(['total', 'model_vendor'])
        const previousWeekFacets = new Set(['model', 'client'])

        try {
            const results = await Promise.all(
                ['mcp_public_leaderboard_weekly', 'mcp_public_leaderboard_daily'].map((name) =>
                    fetchLeaderboardRows(name, 50000)
                )
            )
            const rows = results.flat().filter((row) => row.week && row.facet && row.label)
            const weeks = Array.from(
                new Set(rows.filter((row: any) => row.facet === 'total').map((row: any) => row.week as string))
            ).sort()
            const [previousWeek, latestWeek] = weeks.slice(-2)
            const data = {
                rows: rows.filter(
                    (row: any) =>
                        historyFacets.has(row.facet) ||
                        row.facet.endsWith('_daily') ||
                        row.week === latestWeek ||
                        (previousWeekFacets.has(row.facet) && row.week === previousWeek)
                ),
                fetchedAt: new Date().toISOString(),
            }
            createNode({
                id: createNodeId('mcp-leaderboard'),
                parent: null,
                children: [],
                internal: {
                    type: 'McpLeaderboard',
                    contentDigest: createContentDigest(data),
                },
                ...data,
            })
        } catch (err) {
            console.error('Error fetching the MCP leaderboard endpoints:', err)
        }
    }

    const sourceScaleData = async () => {
        if (!process.env.POSTHOG_APP_API_KEY) return
        try {
            const data = await fetchScaleData(process.env.POSTHOG_APP_API_KEY)
            createNode({
                id: createNodeId('scale-data'),
                parent: null,
                children: [],
                internal: {
                    type: 'ScaleData',
                    contentDigest: createContentDigest(data),
                },
                ...data,
            })
        } catch (err) {
            console.error('Error fetching the /scale data:', err)
        }
    }

    const createProductDataNode = async () => {
        const url = `${process.env.BILLING_SERVICE_URL}/api/products-v2?display_friendly=true`
        const headers = {
            'Content-Type': 'application/json',
        }
        const productData = await fetch(url, {
            method: 'GET',
            headers: headers,
        }).then((res) => res.json())
        const { products } = productData

        const data = {
            products,
        }

        const node = {
            id: createNodeId(`posting-product-data`),
            parent: null,
            children: [],
            internal: {
                type: `ProductData`,
                contentDigest: createContentDigest(data),
            },
            ...data,
        }
        createNode(node)
    }

    tools.forEach((tool) => {
        createNode({
            ...tool,
            id: createNodeId(`tool-${tool.handle}`),
            parent: null,
            children: [],
            internal: {
                type: 'Tool',
                contentDigest: createContentDigest(tool),
            },
        })
    })

    const createRoadmapItems = async (page = 1) => {
        const roadmapQuery = qs.stringify(
            {
                pagination: {
                    page,
                    pageSize: 100,
                },
                populate: {
                    image: true,
                    teams: {
                        populate: {
                            miniCrest: true,
                        },
                    },
                    topic: true,
                    cta: true,
                    profiles: {
                        populate: {
                            avatar: true,
                            teams: {
                                populate: {
                                    miniCrest: true,
                                },
                            },
                        },
                    },
                    githubUrls: true,
                    githubPRMetadata: true,
                    tags: true,
                },
            },
            {
                encodeValuesOnly: true,
            }
        )
        const roadmapsURL = `${process.env.GATSBY_SQUEAK_API_HOST}/api/roadmaps?${roadmapQuery}`
        const { data: roadmaps, meta } = await fetch(roadmapsURL).then((res) => res.json())
        roadmaps.forEach((roadmap) => {
            const {
                id,
                attributes: { image, projectedCompletion, dateCompleted, category, ...other },
            } = roadmap

            const date = dateCompleted || projectedCompletion
            const year = date && Number(dayjs(date).format('YYYY'))

            const cloudinaryMedia = {
                ...image,
                cloudName: process.env.GATSBY_CLOUDINARY_CLOUD_NAME,
                publicId: image?.data?.attributes?.provider_metadata?.public_id,
                originalHeight: image?.data?.attributes?.height,
                originalWidth: image?.data?.attributes?.width,
                originalFormat: (image?.data?.attributes?.ext || '').replace('.', ''),
            }

            const data = {
                strapiID: id,
                date,
                media: cloudinaryMedia,
                type: category,
                year,
                projectedCompletion,
                dateCompleted,
                ...other,
            }
            const roadmapNode = {
                id: createNodeId(`roadmap-${id}`),
                parent: null,
                children: [],
                internal: {
                    type: `Roadmap`,
                    contentDigest: createContentDigest(data),
                },
                ...data,
            }
            createNode(roadmapNode)
        })
        if (meta?.pagination?.pageCount > meta?.pagination?.page) await createRoadmapItems(page + 1)
    }
    const sourceChangelogVideos = async () => {
        const changelogPlaylistVideos = await fetchChangelogPlaylistVideos()
        changelogPlaylistVideos.forEach((video) => {
            const nodeData = {
                videoId: video.videoId,
                publishedAt: video.publishedAt,
                title: video.title,
            }
            const node = {
                id: createNodeId(`changelog-video-${video.videoId}`),
                parent: null,
                children: [],
                internal: {
                    type: `ChangelogVideo`,
                    contentDigest: createContentDigest(nodeData),
                },
                ...nodeData,
            }
            createNode(node)
        })
    }

    const sourcePostCategories = async (page = 1) => {
        const query = qs.stringify(
            {
                pagination: {
                    page,
                    pageSize: 100,
                },
                populate: '*',
            },
            {
                encodeValuesOnly: true,
            }
        )
        const { data: postCategories, meta } = await fetch(
            `${process.env.GATSBY_SQUEAK_API_HOST}/api/post-categories?${query}`
        ).then((res) => res.json())

        postCategories?.forEach(({ id, ...other }) => {
            const node = {
                id: createNodeId(`post-category-${id}`),
                internal: {
                    type: `PostCategory`,
                    contentDigest: createContentDigest(other),
                },
                ...other,
            }
            createNode(node)
        })
        if (meta?.pagination?.pageCount > meta?.pagination?.page) await sourcePostCategories(page + 1)
    }

    const sourceCommunityStats = async () => {
        const host = process.env.GATSBY_SQUEAK_API_HOST
        if (!host) {
            console.warn('GATSBY_SQUEAK_API_HOST not set. Skipping community stats.')
            return
        }

        const notArchived = {
            $or: [{ archived: { $null: true } }, { archived: { $eq: false } }],
        }

        const fetchTotal = async (path: 'questions' | 'replies', filters: Record<string, any>) => {
            const query = qs.stringify(
                {
                    filters,
                    fields: ['id'],
                    pagination: { pageSize: 1, withCount: true },
                },
                { encodeValuesOnly: true }
            )
            try {
                const res = await fetch(`${host}/api/${path}?${query}`).then((r) => r.json() as Promise<any>)
                return res?.meta?.pagination?.total ?? 0
            } catch (error) {
                console.warn(`Failed to fetch community stats (${path}):`, error)
                return 0
            }
        }

        const statsFor = async (forumTag: string | null) => {
            const questionTagFilter = forumTag
                ? { forumTags: { slug: { $eq: forumTag }, topic: { slug: { $eq: QUESTIONS_TOPIC_SLUG } } } }
                : {}
            const replyTagFilter = forumTag ? { question: questionTagFilter } : {}

            const [questions, resolved, replies, helpful] = await Promise.all([
                fetchTotal('questions', { ...notArchived, ...questionTagFilter }),
                fetchTotal('questions', {
                    ...notArchived,
                    ...questionTagFilter,
                    resolved: { $eq: true },
                }),
                fetchTotal('replies', { ...replyTagFilter }),
                fetchTotal('replies', { ...replyTagFilter, helpful: { $eq: true } }),
            ])

            return { questions, resolved, replies, helpful }
        }

        let forumTags: string[] = []
        try {
            const tagsQuery = qs.stringify(
                {
                    filters: { topic: { slug: { $eq: QUESTIONS_TOPIC_SLUG } } },
                    fields: ['slug'],
                    pagination: { pageSize: 100 },
                },
                { encodeValuesOnly: true }
            )
            const tagsRes = (await fetch(`${host}/api/forum-tags?${tagsQuery}`).then((r) => r.json())) as any
            forumTags = (tagsRes?.data ?? []).map((tag: any) => tag.attributes?.slug).filter(Boolean)
        } catch (error) {
            console.warn('Failed to fetch forum tags for community stats:', error)
        }

        await Promise.all(
            [null, ...forumTags].map(async (forumTag) => {
                const counts = await statsFor(forumTag)
                const data = { forumTag, ...counts }
                createNode({
                    id: createNodeId(`community-stats-${forumTag ?? 'site'}`),
                    parent: null,
                    children: [],
                    internal: {
                        type: 'CommunityStats',
                        contentDigest: createContentDigest(data),
                    },
                    ...data,
                })
            })
        )
    }

    const sourceForumContributors = async () => {
        const host = process.env.GATSBY_SQUEAK_API_HOST
        if (!host) {
            console.warn('GATSBY_SQUEAK_API_HOST not set. Skipping forum contributors.')
            return
        }

        const maxContributorsShown = 8
        const aiProfileId = Number(process.env.GATSBY_AI_PROFILE_ID)
        const now = new Date()
        const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))
        const nextMonthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1))

        type ContributorTopic = { label: string; slug: string; icon: string | null; sortOrder: number | null }
        type ContributorTally = {
            profileId: number
            profile: any
            replyCount: number
            replyCountByTopicSlug: Map<string, { topic: ContributorTopic; replyCount: number }>
        }
        const tallyByProfileId = new Map<number, ContributorTally>()

        const isCountedReply = (reply: any) => {
            const profile = reply.attributes?.profile?.data
            const question = reply.attributes?.question?.data
            if (!profile || !question) return false
            if (question.attributes.archived) return false
            if (question.attributes.profile?.data?.id === profile.id) return false
            if (question.attributes.forumTopic?.data?.attributes?.slug === 'introductions') return false
            if (profile.attributes.startDate || profile.attributes.teams?.data?.length) return false
            return profile.id !== aiProfileId
        }

        const tallyReply = (reply: any) => {
            const profile = reply.attributes.profile.data
            const topic: ContributorTopic | undefined =
                reply.attributes.question.data.attributes.forumTopic?.data?.attributes
            const tally = tallyByProfileId.get(profile.id) ?? {
                profileId: profile.id,
                profile: profile.attributes,
                replyCount: 0,
                replyCountByTopicSlug: new Map(),
            }
            tally.replyCount += 1
            if (topic) {
                const topicTally = tally.replyCountByTopicSlug.get(topic.slug) ?? { topic, replyCount: 0 }
                topicTally.replyCount += 1
                tally.replyCountByTopicSlug.set(topic.slug, topicTally)
            }
            tallyByProfileId.set(profile.id, tally)
        }

        const tallyRepliesFromPage = async (page: number): Promise<void> => {
            const query = qs.stringify(
                {
                    filters: { createdAt: { $gte: monthStart.toISOString(), $lt: nextMonthStart.toISOString() } },
                    sort: ['id:asc'],
                    fields: ['id'],
                    populate: {
                        profile: {
                            fields: ['firstName', 'lastName', 'color', 'gravatarURL', 'startDate'],
                            populate: { teams: { fields: ['id'] }, avatar: { fields: ['url'] } },
                        },
                        question: {
                            fields: ['archived'],
                            populate: {
                                profile: { fields: ['id'] },
                                forumTopic: { fields: ['label', 'slug', 'icon', 'sortOrder'] },
                            },
                        },
                    },
                    pagination: { page, pageSize: 100 },
                },
                { encodeValuesOnly: true }
            )
            const response = await fetch(`${host}/api/replies?${query}`)
            if (!response.ok) throw new Error(`replies page ${page} returned ${response.status}`)
            const { data: replies, meta } = (await response.json()) as any
            replies.filter(isCountedReply).forEach(tallyReply)
            if (meta?.pagination?.pageCount > page) await tallyRepliesFromPage(page + 1)
        }

        try {
            await tallyRepliesFromPage(1)
        } catch (error) {
            console.warn('Failed to fetch forum contributors:', error)
            return
        }

        const topTopicOf = ({ replyCountByTopicSlug }: ContributorTally) => {
            const [topTopicTally] = [...replyCountByTopicSlug.values()].sort(
                (first, second) =>
                    second.replyCount - first.replyCount ||
                    (first.topic.sortOrder ?? Infinity) - (second.topic.sortOrder ?? Infinity)
            )
            if (!topTopicTally) return null
            const { label, slug, icon } = topTopicTally.topic
            return { label, slug, icon: icon ?? null }
        }

        const topContributors = [...tallyByProfileId.values()]
            .sort((first, second) => second.replyCount - first.replyCount || first.profileId - second.profileId)
            .slice(0, maxContributorsShown)

        topContributors.forEach((tally) => {
            const { firstName, lastName, color, gravatarURL, avatar } = tally.profile
            const contributor = {
                profileId: tally.profileId,
                firstName: firstName ?? null,
                lastName: lastName ?? null,
                color: color ?? null,
                gravatarURL: gravatarURL || null,
                avatarUrl: avatar?.data?.attributes?.url ?? null,
                topTopic: topTopicOf(tally),
            }
            createNode({
                id: createNodeId(`forum-contributor-${tally.profileId}`),
                parent: null,
                children: [],
                internal: {
                    type: 'ForumContributor',
                    contentDigest: createContentDigest(contributor),
                },
                ...contributor,
            })
        })
    }

    const sourceShopifyNodes = async () => {
        const shopifyURL = process.env.GATSBY_MYSHOPIFY_URL
        const shopifyAdminAPIVersion = process.env.GATSBY_SHOPIFY_ADMIN_API_VERSION
        const shopifyAdminAPIAPIPassword = process.env.SHOPIFY_APP_PASSWORD

        if (!shopifyURL || !shopifyAdminAPIVersion || !shopifyAdminAPIAPIPassword) return
        let responseData: MetaobjectsResponseData | undefined

        try {
            const response = await fetch(`https://${shopifyURL}/admin/api/${shopifyAdminAPIVersion}/graphql.json`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Shopify-Access-Token': shopifyAdminAPIAPIPassword!,
                },
                body: JSON.stringify({
                    query: `
                    {
                        metaobjects(type: "merch_navigation", first: 100) {
                            edges {
                              node {
                                fields {
                                  references(first: 5) {
                                    edges {
                                        node {
                                            __typename
                                            ...on Collection {
                                              title
                                              handle
                                              id
                                            }    
                                        }
                                    }
                                  }
                                }
                              }
                            }
                          }
                      }
                      
                  `,
                }),
            })

            responseData = (await response.json()) as MetaobjectsResponseData
        } catch (error) {
            throw new Error(error)
        }

        // we want the collection "All Products" to always be at the top of the list
        const collections: MetaobjectsCollection[] =
            responseData.data.metaobjects.edges[0].node.fields[0].references.edges
                .map((item: MetaobjectsReferencesEdge) => ({
                    title: item.node.title,
                    handle: item.node.handle,
                }))
                .sort((a: MetaobjectsCollection, b: MetaobjectsCollection) =>
                    a.handle === 'frontpage' ? -1 : b.handle === 'frontpage' ? 1 : 0
                )

        collections.forEach((collection, i) => {
            const node = {
                url: `/merch/${collection.handle}`,
                title: collection.title,
                handle: collection.handle,
                id: createNodeId(`MerchNavigation-${i}`),
                parent: null,
                children: [],
                internal: {
                    type: `MerchNavigation`,
                    contentDigest: createContentDigest(collection),
                },
            }

            createNode(node)
        })

        const getCollectionByHandle = async (handle: string) => {
            const collection = await fetch(`https://${shopifyURL}/admin/api/${shopifyAdminAPIVersion}/graphql.json`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Shopify-Access-Token': shopifyAdminAPIAPIPassword!,
                },
                body: JSON.stringify({
                    query: ` {
                collectionByHandle(handle: "${handle}") {
                  handle
                  products(first: 250) {
                    nodes {
                      description
                      descriptionHtml
                      featuredMedia {
                        preview {
                          image {
                            width
                            height
                            originalSrc
                          }
                        }
                      }
                      handle
                      id
                      media(first: 250) {
                        nodes {
                          mediaContentType
                          preview {
                            image {
                              width
                              height
                              originalSrc
                            }
                          }
                        }
                      }
                      metafields(first: 250) {
                        nodes {
                          value
                          key
                          namespace
                        }
                      }
                      options {
                        shopifyId: id
                        name
                        values
                      }
                      priceRangeV2 {
                        maxVariantPrice {
                          amount
                        }
                        minVariantPrice {
                          amount
                        }
                      }
                      shopifyId: id
                      status
                      title
                      tags
                      totalInventory
                      createdAt
                      category {
                        id
                        name
                        level
                        parentId
                      }
                    }
                  }
                }
              } 
                  `,
                }),
            }).then((res) => res.json())
            return collection
        }

        const getAllVariants = async () => {
            let allVariants = []
            let hasNextPage = true
            let cursor = null

            while (hasNextPage) {
                const response = await fetch(`https://${shopifyURL}/admin/api/${shopifyAdminAPIVersion}/graphql.json`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-Shopify-Access-Token': shopifyAdminAPIAPIPassword!,
                    },
                    body: JSON.stringify({
                        query: `{
                            productVariants(first: 250${cursor ? `, after: "${cursor}"` : ''}) {
                                pageInfo {
                                    hasNextPage
                                    endCursor
                                }
                                nodes {
                                    inventoryPolicy
                                    availableForSale
                                    media(first: 250) {
                                        nodes {
                                            preview {
                                                image {
                                                    width
                                                    height
                                                    originalSrc
                                                }
                                            }
                                        }
                                    }
                                    price
                                    product {
                                        shopifyId: id
                                        title
                                        featuredMedia {
                                            preview {
                                                image {
                                                    width
                                                    height
                                                    originalSrc
                                                }
                                            }
                                        }
                                    }
                                    selectedOptions {
                                        name
                                        value
                                    }
                                    shopifyId: id
                                    sku
                                    title
                                }
                            }
                        }`,
                    }),
                }).then((res) => res.json())

                const { nodes, pageInfo } = response.data.productVariants
                allVariants = [...allVariants, ...nodes]
                hasNextPage = pageInfo.hasNextPage
                cursor = pageInfo.endCursor
            }

            return { data: { productVariants: { nodes: allVariants } } }
        }

        const variants = await getAllVariants()

        const createShopifyNodesByCollectionHandle = async (handle: string) => {
            const collection = await getCollectionByHandle(handle)

            const moveNodesToParent = (obj) => {
                if (Array.isArray(obj)) {
                    return obj.map(moveNodesToParent)
                } else if (obj && typeof obj === 'object') {
                    if (obj.nodes) {
                        return moveNodesToParent(obj.nodes)
                    }
                    return Object.fromEntries(
                        Object.entries(obj).map(([key, value]) => [key, moveNodesToParent(value)])
                    )
                }
                return obj
            }

            const products = moveNodesToParent(collection.data.collectionByHandle.products.nodes).filter(
                (product) => product.status === 'ACTIVE' && !!product.featuredMedia
            )
            products.forEach((product) => {
                product.variants = moveNodesToParent(
                    variants.data.productVariants.nodes.filter(
                        (variant) => variant.product.shopifyId === product.shopifyId
                    )
                )
                const node = {
                    id: createNodeId(`shopify-product-${product.shopifyId}`),
                    internal: {
                        type: 'ShopifyProduct',
                        contentDigest: createContentDigest(product),
                    },
                    ...product,
                }
                createNode(node)
            })
            const data = {
                handle: collection.data.collectionByHandle.handle,
                products: products.map((product) => ({ shopifyId: product.shopifyId })),
            }
            const node = {
                id: createNodeId(`shopify-collection-${handle}`),
                internal: {
                    type: 'ShopifyCollection',
                    contentDigest: createContentDigest(data),
                },
                ...data,
            }
            createNode(node)
        }

        await Promise.all([
            createShopifyNodesByCollectionHandle('frontpage'),
            createShopifyNodesByCollectionHandle('kits'),
        ])
    }

    const fetchSlackEmojis = async () => {
        const slackToken = process.env.SLACK_API_KEY
        const { emoji } = await fetch('https://slack.com/api/emoji.list', {
            headers: {
                Authorization: `Bearer ${slackToken}`,
            },
        }).then((res) => res.json())
        Object.entries(emoji).forEach(([name, url]) => {
            const node = {
                id: createNodeId(`slack-emoji-${name}`),
                internal: {
                    type: 'SlackEmoji',
                    contentDigest: createContentDigest(url),
                },
                name,
                url,
            }
            createNode(node)
        })
    }
    const sourceSlackEmojis = async () => {
        if (!process.env.SLACK_API_KEY) return
        await fetchSlackEmojis()
    }

    const fetchG2Reviews = async (url) => {
        const g2Token = process.env.G2_API_KEY
        const { data, links } = await fetch(url, {
            headers: {
                Authorization: `Token ${g2Token}`,
            },
        }).then((res) => res.json())
        if (data?.length > 0) {
            data.forEach((review) => {
                const node = {
                    id: createNodeId(`g2-review-${review.id}`),
                    internal: {
                        type: 'G2Review',
                        contentDigest: createContentDigest(review),
                    },
                    ...review,
                }
                createNode(node)
            })
        }
        if (links?.next) {
            await fetchG2Reviews(links.next)
        }
    }

    const sourceG2Reviews = async () => {
        if (!process.env.G2_API_KEY) return
        try {
            await fetchG2Reviews('https://data.g2.com/api/v1/survey-responses?page[size]=100')
        } catch (err) {
            console.warn('Failed to source G2 reviews:', err)
        }
    }

    const sourceCloudinaryImages = async () => {
        if (
            !process.env.CLOUDINARY_API_KEY ||
            !process.env.CLOUDINARY_API_SECRET ||
            !process.env.GATSBY_CLOUDINARY_CLOUD_NAME
        )
            return
        const { resources } = await fetch(
            `https://api.cloudinary.com/v1_1/${process.env.GATSBY_CLOUDINARY_CLOUD_NAME}/resources/image?prefix=hogs&type=upload&max_results=500`,
            {
                headers: {
                    Authorization: `Basic ${Buffer.from(
                        `${process.env.CLOUDINARY_API_KEY}:${process.env.CLOUDINARY_API_SECRET}`
                    ).toString('base64')}`,
                },
            }
        ).then((res) => res.json())
        resources.forEach((resource) => {
            const node = {
                id: createNodeId(`cloudinary-image-${resource.public_id}`),
                internal: {
                    type: 'CloudinaryImage',
                    contentDigest: createContentDigest(resource),
                },
                ...resource,
            }
            createNode(node)
        })
    }

    const RESEARCHER_GITHUB_HANDLES = ['nicowaltz', 'robbie-c', 'joshsny', 'MarconLP', 'k11kirky', 'jamesefhawkins']

    async function sourceResearchMergedPRs() {
        const query = `org:posthog is:pr is:merged -repo:posthog/posthog.com ${RESEARCHER_GITHUB_HANDLES.map(
            (handle) => `author:${handle}`
        ).join(' ')}`

        const response = await fetch(
            `https://api.github.com/search/issues?q=${encodeURIComponent(query)}&sort=updated&order=desc&per_page=50`
        )

        if (!response.ok) {
            console.warn(`Failed to fetch research merged PRs: ${response.statusText}`)
            return
        }

        const data = await response.json()
        const items = Array.isArray(data?.items) ? data.items : []

        items
            .filter((item) => /^(feat|epic)/i.test((item.title ?? '').trim()))
            .map((item) => ({
                title: item.title,
                url: item.html_url,
                repo: item.repository_url?.split('/').pop() ?? 'posthog',
                author: item.user?.login ?? 'unknown',
                mergedAt: item.pull_request?.merged_at ?? item.closed_at ?? null,
            }))
            .sort((a, b) => {
                const aTime = a.mergedAt ? Date.parse(a.mergedAt) : 0
                const bTime = b.mergedAt ? Date.parse(b.mergedAt) : 0
                return bTime - aTime
            })
            .slice(0, 8)
            .forEach((pr) => {
                createNode({
                    id: createNodeId(`research-merged-pr-${pr.url}`),
                    parent: null,
                    children: [],
                    internal: {
                        type: `ResearchMergedPr`,
                        contentDigest: createContentDigest(pr),
                    },
                    ...pr,
                })
            })
    }

    async function sourceGithubNodes() {
        if (!process.env.GITHUB_API_KEY) return

        const githubHeaders: HeadersInit = { Authorization: `token ${process.env.GITHUB_API_KEY}` }

        const extractIntroSection = (markdown: string): string => {
            const headingMatch = markdown.match(/^#{1,2}\s+/m)

            if (headingMatch) {
                const headingIndex = markdown.indexOf(headingMatch[0])
                return markdown.substring(0, headingIndex).trim()
            }

            return markdown
        }

        const extractGettingStartedSection = (markdown: string): string => {
            const gettingStartedMatch = markdown.match(/^#{1,2}\s+Getting started\s*$/im)

            if (gettingStartedMatch) {
                const startIndex = markdown.indexOf(gettingStartedMatch[0])
                const afterHeading = markdown.substring(startIndex + gettingStartedMatch[0].length)

                const nextHeadingMatch = afterHeading.match(/^#+\s+/m)

                if (nextHeadingMatch) {
                    const endIndex = afterHeading.indexOf(nextHeadingMatch[0])
                    return '## Installation\n\n' + afterHeading.substring(0, endIndex).trim()
                }

                return '## Installation\n\n' + afterHeading.trim()
            }

            return ''
        }

        const fetchPostHogPipelines = async (
            type: 'transformation' | 'destination' | 'source_webhook',
            generateSlug: (pipeline: any) => string
        ) => {
            const { results } = await fetch(
                `https://us.posthog.com/api/public_hog_function_templates?type=${type}&limit=350`
            ).then((res) => res.json())
            await Promise.all(
                results.map(async (pipeline) => {
                    let additionalData = {}

                    if (pipeline.id.startsWith('segment-')) {
                        const cleanMarkdown = (markdown: string) => {
                            return markdown
                                .replaceAll(/^---[\s\S]*?---/g, '') // Remove frontmatter
                                .replaceAll(/{%\s*.*?\s*%}/g, '') // Remove {% ... %}
                                .replaceAll(/{:.*?}/g, '') // Remove {: ... }
                                .replaceAll(/{{.*?}}/g, '') // Remove {{ ... }}
                                .replaceAll('Segment', 'PostHog')
                                .replaceAll('Connections > Catalog', 'Data pipelines')
                                .replaceAll('Catalog', 'Data pipelines')
                                .replaceAll(' (Actions)', '')
                                .replaceAll('segmentio', 'posthog')
                                .replaceAll(/\[([^\]]+)\]\(https?:\/\/[^\/]*segment\.com[^)]*\)(\s*\{:.*?\})?/g, '$1') // Remove segment.com links completely, keeping only the link text
                                .replaceAll(/> \w+ ""/g, '')
                                .replaceAll(/^.*Both of these destinations receive data from PostHog.*$/gm, '') // Remove banner regarding the Actions-framework
                                .replaceAll(
                                    /^.*(?:maintains this destination|maintained by|contact.*support|support.*team).*$/gm,
                                    ''
                                ) // Remove lines about other companies maintaining destinations or contact support
                                .trim()
                        }

                        const response = await fetch(
                            `https://raw.githubusercontent.com/posthog/segment-docs/refs/heads/develop/src/connections/destinations/catalog/${pipeline.id.replace(
                                'segment-',
                                ''
                            )}/index.md`,
                            { headers: githubHeaders }
                        )
                        let markdown = await response.text()
                        if (response.status !== 200) markdown = ''
                        markdown = cleanMarkdown(markdown)

                        additionalData = {
                            introSnippet: extractIntroSection(markdown),
                            installationSnippet: extractGettingStartedSection(markdown),
                        }
                    }

                    const slug = generateSlug(pipeline)
                    const node = {
                        id: createNodeId(`posthog-pipeline-${pipeline.id}`),
                        internal: {
                            type: 'PostHogPipeline',
                            contentDigest: createContentDigest({ pipeline }),
                        },
                        pipelineId: pipeline.id,
                        slug,
                        type,
                        ...pipeline,
                        ...additionalData,
                    }
                    createNode(node)
                })
            )
        }

        await Promise.all([
            fetchPostHogPipelines('transformation', (pipeline) => pipeline.id.replace('plugin-', '')),
            fetchPostHogPipelines('destination', (pipeline) => pipeline.id.replace('template-', '')),
            fetchPostHogPipelines('source_webhook', (pipeline) => pipeline.id.replace('template-', '')),
        ])
    }

    const fetchWorkflowTemplates = async () => {
        const data = await fetch('https://us.posthog.com/api/public_hog_flow_templates?limit=350').then((res) =>
            res.json()
        )
        data.results.forEach((template) => {
            const node = {
                id: createNodeId(`posthog-workflow-template-${template.id}`),
                internal: {
                    type: 'PostHogWorkflowTemplate',
                    contentDigest: createContentDigest({ template }),
                },
                templateId: template.id,
                ...template,
            }
            createNode(node)
        })
    }

    const fetchReferences = async () => {
        /** Keep the pinned `latest` row + newest N versioned rows per SDK so builds stay fast. */
        const MAX_VERSIONS_PER_SDK = 10

        const fetchRows = async (filters: Record<string, unknown>, pageSize: number) => {
            const referenceQuery = qs.stringify(
                {
                    // Markdown references share these referenceIds with no `data`; skip them so they don't take HogRef slots.
                    filters: { ...filters, data: { $notNull: true } },
                    pagination: { page: 1, pageSize },
                    sort: ['createdAt:desc'],
                },
                { encodeValuesOnly: true }
            )
            const url = `${process.env.GATSBY_SQUEAK_API_HOST}/api/sdk-references?${referenceQuery}`
            const { data } = await fetch(url).then((res) => res.json())
            return (data ?? []) as Array<{ attributes?: { data?: Record<string, unknown> } }>
        }

        const createReferenceNode = (refData: Record<string, unknown>) => {
            createNode({
                parent: null,
                children: [],
                internal: {
                    type: `SdkReferences`,
                    contentDigest: createContentDigest(refData),
                },
                ...refData,
                // Strapi payload is validated at runtime; `id` lives on `data`.
            } as unknown as Parameters<typeof createNode>[0])
        }

        const legacyHogRefSdkIds = getLegacyHogRefSdkIds(SUPPORTED_SDK_IDS)

        await Promise.all(
            legacyHogRefSdkIds.flatMap((referenceId) => [
                fetchRows({ referenceId: { $eq: referenceId }, version: { $containsi: 'latest' } }, 1),
                fetchRows(
                    { referenceId: { $eq: referenceId }, version: { $notContainsi: 'latest' } },
                    MAX_VERSIONS_PER_SDK
                ),
            ])
        ).then((batches) => {
            for (const batch of batches) {
                for (const reference of batch) {
                    const refData = reference?.attributes?.data
                    if (refData) createReferenceNode(refData)
                }
            }
        })
    }

    const fetchEvents = async (page = 1) => {
        const eventsQuery = qs.stringify(
            {
                pagination: {
                    page,
                    pageSize: 100,
                },
                sort: ['date:desc'],
                populate: {
                    location: {
                        populate: ['venue'],
                    },
                    photos: true,
                    speakers: true,
                    partners: true,
                },
            },
            { encodeValuesOnly: true }
        )
        const eventsUrl = `${process.env.GATSBY_SQUEAK_API_HOST}/api/events?${eventsQuery}`
        const { data: events, meta } = await fetch(eventsUrl).then((res) => res.json())
        events.forEach((event) => {
            const node = {
                ...event,
                strapiID: event.id,
                id: createNodeId(`event-${event.id}`),
                internal: {
                    type: 'Event',
                    contentDigest: createContentDigest(event),
                },
            }
            createNode(node)
        })
        if (meta?.pagination?.pageCount > meta?.pagination?.page) await fetchEvents(page + 1)
    }

    const fetchAchievements = async () => {
        const query = qs.stringify({
            populate: ['icon', 'achievement_group.achievements.icon'],
            publicationState: 'preview',
        })
        const { data } = await fetch(`${process.env.GATSBY_SQUEAK_API_HOST}/api/achievements?${query}`).then((res) =>
            res.json()
        )
        data.forEach((achievement) => {
            const node = {
                id: createNodeId(`achievement-${achievement.id}`),
                internal: {
                    type: 'Achievement',
                    contentDigest: createContentDigest(achievement),
                },
                strapiID: achievement.id,
                ...achievement?.attributes,
            }
            createNode(node)
        })
    }

    const fetchAchievementGroups = async () => {
        const query = qs.stringify({
            populate: ['achievements.icon', 'icon'],
            publicationState: 'preview',
        })
        const { data } = await fetch(`${process.env.GATSBY_SQUEAK_API_HOST}/api/achievement-groups?${query}`).then(
            (res) => res.json()
        )
        data.forEach((achievement) => {
            const node = {
                id: createNodeId(`achievement-group-${achievement.id}`),
                internal: {
                    type: 'AchievementGroup',
                    contentDigest: createContentDigest(achievement),
                },
                strapiID: achievement.id,
                ...achievement?.attributes,
            }
            createNode(node)
        })
    }

    const fetchRewards = async () => {
        const { data } = await fetch(`${process.env.GATSBY_SQUEAK_API_HOST}/api/points/rewards`).then((res) =>
            res.json()
        )
        data.forEach((reward) => {
            const node = {
                id: createNodeId(`reward-${reward.handle}`),
                internal: {
                    type: 'Reward',
                    contentDigest: createContentDigest(reward),
                },
                ...reward,
            }
            createNode(node)
        })
    }

    const fetchDataWarehouseSources = async () => {
        try {
            const response = await fetch('https://us.posthog.com/api/public_source_configs')
            const data = await response.json()
            if (data?.type === 'invalid_request' || data?.code === 'not_found') {
                console.warn('Failed to fetch data warehouse sources:', data?.detail || 'unknown error')
                return
            }
            const configs = Array.isArray(data) ? data : Object.values(data)

            for (const config of configs) {
                const displayName = config.label || config.name
                if (!displayName) continue
                // Prefer the slug from the source's own posthog.com docsUrl so the listing link always
                // matches the committed doc file (e.g. `active-campaign`, not the label-derived
                // `activecampaign`). Fall back to the label for sources without a posthog docs URL.
                const docsSlug = config.docsUrl?.match(
                    /\/docs\/(?:cdp|data-pipelines|data-warehouse)\/sources\/([^/?#]+)/
                )?.[1]
                const labelSlug = displayName
                    .toLowerCase()
                    .replace(/\./g, '')
                    .replace(/\s+/g, '-')
                    .replace(/[^a-z0-9-]/g, '')
                const slug = docsSlug || labelSlug

                createNode({
                    id: createNodeId(`posthog-source-${config.name}`),
                    internal: {
                        type: 'PostHogSource',
                        contentDigest: createContentDigest(config),
                    },
                    sourceId: config.name,
                    slug,
                    name: displayName,
                    category: config.category || null,
                    icon_url: config.iconPath ? `https://us.posthog.com${config.iconPath}` : null,
                    docsUrl: config.docsUrl || null,
                    unreleased: config.unreleasedSource || false,
                    featured: config.featured || false,
                    caption: config.caption || null,
                    sourceFields: config.fields || [],
                    tables: config.tables || [],
                    permissionsCaption: config.permissionsCaption || null,
                    featureFlag: config.featureFlag || null,
                })
            }
        } catch (error) {
            console.warn('Failed to fetch data warehouse sources:', error)
        }
    }

    // The API scopes a person can grant to a personal API key or OAuth app, with what each one
    // covers, for /docs/api/scopes. PostHog builds the list from the scope declarations in its repo
    // (posthog/scope_docs.py) and oauth.posthog.com caches it. Fails soft: without it the page shows
    // its empty state and the build still passes.
    const fetchScopeReference = async () => {
        try {
            // The signal also aborts reading the body, so a stalled response can't hold up the build.
            const response = await fetch('https://oauth.posthog.com/oauth/scopes', {
                signal: AbortSignal.timeout(15000),
            })
            if (!response.ok) {
                console.warn('Failed to fetch API scopes:', response.status)
                return
            }
            const data = await response.json()
            const groups: string[] = Array.isArray(data?.groups) ? data.groups : []
            const objects = Array.isArray(data?.objects) ? data.objects : []

            for (const scopeObject of objects) {
                createNode({
                    id: createNodeId(`posthog-scope-object-${scopeObject.object}`),
                    internal: {
                        type: 'PostHogScopeObject',
                        contentDigest: createContentDigest(scopeObject),
                    },
                    scopeObject: scopeObject.object,
                    name: scopeObject.name,
                    plural: scopeObject.plural,
                    description: scopeObject.description,
                    group: scopeObject.group,
                    groupOrder: groups.indexOf(scopeObject.group),
                    docsUrl: scopeObject.docs_url || null,
                    organizationWide: Boolean(scopeObject.organization_wide),
                    actions: (scopeObject.actions || []).map((action) => ({
                        action: action.action,
                        scope: action.scope,
                        oauth: Boolean(action.oauth),
                        warning: action.warning || null,
                    })),
                    writeRequires: scopeObject.write_requires || null,
                })
            }
        } catch (error) {
            console.warn('Failed to fetch API scopes:', error)
        }
    }

    // Early Access Features ("Coming Soon" / betas) from PostHog's public EAF endpoint,
    // sourced at build time so /roadmap server-renders instantly and is indexable.
    // Each feature's waitlist survey is joined in from the public surveys endpoint by
    // matching the survey's linked_flag_key to the feature's flagKey, so the roadmap can
    // collect sign-ups without any backend coupling. The page still revalidates
    // client-side via posthog-js for freshness.
    // Waitlist signups per survey, for the roadmap's "Popular" ranking. Aggregating survey
    // responses needs a personal API key (query:read scope) — the public project token can't.
    // Fails soft: without the key (or on any error) no counts attach and the ranking is hidden.
    const fetchWaitlistCounts = async (): Promise<Record<string, number>> => {
        const personalKey = process.env.POSTHOG_ROADMAP_API_KEY
        if (!personalKey) return {}
        try {
            const res = await fetch('https://us.posthog.com/api/projects/2/query/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${personalKey}` },
                body: JSON.stringify({
                    query: {
                        kind: 'HogQLQuery',
                        query: "SELECT properties.$survey_id AS survey_id, count() AS signups FROM events WHERE event = 'survey sent' AND timestamp >= now() - INTERVAL 24 MONTH GROUP BY survey_id",
                    },
                }),
            })
            if (!res.ok) {
                console.warn(`Failed to fetch waitlist counts: HTTP ${res.status}`)
                return {}
            }
            const { results } = await res.json()
            if (!Array.isArray(results)) return {}
            const counts: Record<string, number> = {}
            results.forEach(([surveyId, signups]: [string, number]) => {
                if (surveyId) counts[surveyId] = signups
            })
            return counts
        } catch (error) {
            console.warn('Failed to fetch waitlist counts:', error)
            return {}
        }
    }

    const sourceEarlyAccessFeatures = async () => {
        const token = process.env.GATSBY_POSTHOG_API_KEY
        if (!token) return
        try {
            const host = process.env.GATSBY_POSTHOG_API_HOST || 'https://us.i.posthog.com'
            const [featuresRes, surveysRes, waitlistCounts] = await Promise.all([
                fetch(`${host}/api/early_access_features/?token=${token}&stage=concept&stage=alpha&stage=beta`),
                fetch(`${host}/api/surveys/?token=${token}`),
                fetchWaitlistCounts(),
            ])
            if (!featuresRes.ok) {
                console.warn(`Failed to fetch early access features: HTTP ${featuresRes.status}`)
                return
            }
            const { earlyAccessFeatures } = await featuresRes.json()
            if (!Array.isArray(earlyAccessFeatures)) return

            // Launched `api` surveys linked to a flag, keyed by that flag — these are the
            // waitlist surveys for Coming Soon features.
            const waitlistSurveyByFlagKey: Record<string, { survey_id: string; survey_question_id?: string }> = {}
            if (surveysRes.ok) {
                const { surveys } = await surveysRes.json()
                if (Array.isArray(surveys)) {
                    surveys
                        .filter((s) => s?.type === 'api' && s?.linked_flag_key && s?.start_date && !s?.end_date)
                        .forEach((s) => {
                            waitlistSurveyByFlagKey[s.linked_flag_key] = {
                                survey_id: s.id,
                                survey_question_id: s.questions?.[0]?.id,
                            }
                        })
                }
            } else {
                console.warn(`Failed to fetch surveys for waitlist join: HTTP ${surveysRes.status}`)
            }

            earlyAccessFeatures
                .filter((feature) => feature?.flagKey)
                .forEach((feature) => {
                    // Explicit payload from the feature wins; the flag-key join is the fallback.
                    const payload = {
                        ...waitlistSurveyByFlagKey[feature.flagKey],
                        ...(feature.payload || {}),
                    }
                    createNode({
                        id: createNodeId(`early-access-feature-${feature.flagKey}`),
                        internal: {
                            type: 'EarlyAccessFeature',
                            contentDigest: createContentDigest({ ...feature, payload }),
                        },
                        name: feature.name,
                        description: feature.description,
                        stage: feature.stage,
                        documentationUrl: feature.documentationUrl,
                        flagKey: feature.flagKey,
                        // The EAF id is a UUIDv7; the roadmap derives a "created" date from it
                        // (see useEarlyAccessFeatures) to flag/sort recently added features.
                        featureId: feature.id,
                        // Signups on the linked waitlist survey — null when unknown (no personal
                        // API key at build time, or no linked survey).
                        waitlistCount: payload.survey_id != null ? waitlistCounts[payload.survey_id] ?? null : null,
                        payload,
                        // Display name of the assigned person or role in PostHog; the roadmap
                        // resolves it to a small team (see useRoadmapEarlyAccessFeatures).
                        assignee: feature.assignee || null,
                    })
                })
        } catch (error) {
            console.warn('Failed to fetch early access features:', error)
        }
    }

    // Self-driving PRs: real pull requests PostHog's self-driving system opened from an
    // Inbox report — both merged PRs (the loop's shipped work) and the open drafts it
    // currently has awaiting human review. They're matched on the Inbox footer every such
    // PR body carries ("...from an inbox report" + a posthog-code://inbox link).
    // Runs outside the GITHUB_API_KEY gate so preview and local builds get nodes too:
    // the search API works unauthenticated, and a token (GITHUB_API_KEY, or the
    // Actions-provided GITHUB_TOKEN in CI) just raises the rate limit. Fails soft —
    // the /self-driving ticker and the docs loop diagram hide themselves when no nodes exist.
    async function sourceSelfDrivingPRs() {
        const token = process.env.GITHUB_API_KEY || process.env.GITHUB_TOKEN
        const headers: HeadersInit = token ? { Authorization: `token ${token}` } : {}

        const parseCommitTitle = (rawTitle: string) => {
            const match = rawTitle.match(/^(\w+)(?:\(([^)]+)\))?!?:\s*(.+)$/)
            if (match) {
                return { type: match[1].toLowerCase(), scope: match[2] || '', summary: match[3].trim() }
            }
            return { type: '', scope: '', summary: rawTitle }
        }

        // Run one GitHub search. Returns [] on any failure so a single bad response never
        // breaks the build — consumers hide themselves when there are no nodes.
        const search = async (q: string): Promise<any[]> => {
            try {
                const response = await fetch(
                    `https://api.github.com/search/issues?${new URLSearchParams({
                        q,
                        sort: 'updated',
                        order: 'desc',
                        per_page: '30',
                    }).toString()}`,
                    { headers }
                ).then((res) => res.json())

                if (!Array.isArray(response?.items)) {
                    console.warn('Self-driving PR sourcing returned no items:', response?.message || response)
                    return []
                }
                return response.items
            } catch (error) {
                console.warn('Failed to source self-driving PRs:', error)
                return []
            }
        }

        const [merged, drafts] = await Promise.all([
            search('repo:PostHog/posthog is:pr is:merged "from an inbox report"'),
            search('repo:PostHog/posthog is:pr is:open draft:true "from an inbox report"'),
        ])

        // Merged first so a PR that merged between the two searches wins over its draft copy.
        const byNumber = new Map<number, any>()
        for (const item of [...merged, ...drafts]) {
            const hasMarker = typeof item.body === 'string' && item.body.includes('posthog-code://inbox')
            if (hasMarker && !byNumber.has(item.number)) {
                byNumber.set(item.number, item)
            }
        }

        byNumber.forEach((item) => {
            const { type, scope, summary } = parseCommitTitle(item.title || '')
            const mergedAt = item.pull_request?.merged_at || null
            const state = mergedAt ? 'merged' : item.draft ? 'draft' : 'open'
            const data = {
                prNumber: item.number,
                title: item.title,
                summary,
                type,
                scope,
                url: item.html_url,
                state,
                openedAt: item.created_at,
                mergedAt: mergedAt || item.closed_at,
            }
            const node = {
                id: createNodeId(`self-driving-pr-${item.number}`),
                parent: null,
                children: [],
                internal: {
                    type: `SelfDrivingPullRequest`,
                    contentDigest: createContentDigest(data),
                },
                ...data,
            }
            createNode(node)
        })
    }

    await Promise.all([
        createProductDataNode(),
        createRoadmapItems(),
        sourceEarlyAccessFeatures(),
        sourceChangelogVideos(),
        sourcePostCategories(),
        sourceCommunityStats(),
        sourceForumContributors(),
        sourceMCPLeaderboard(),
        sourceScaleData(),
        sourceAIAdoption(),
        sourceShopifyNodes(),
        sourceSlackEmojis(),
        sourceG2Reviews(),
        sourceCloudinaryImages(),
        sourceGithubNodes(),
        sourceResearchMergedPRs(),
        sourceSelfDrivingPRs(),
        fetchWorkflowTemplates(),
        fetchReferences(),
        fetchEvents(),
        fetchAchievements(),
        fetchAchievementGroups(),
        fetchRewards(),
        fetchDataWarehouseSources(),
        fetchScopeReference(),
    ])
}
