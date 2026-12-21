export const QUESTIONS_TOPIC_SLUG = 'ask-the-hogs'

const TAG_FOR_DOCS_TOPIC_LABEL: Record<string, string> = {
    'ai observability': 'ai-observability',
    cdp: 'cdp-and-pipelines',
    'data warehouse': 'data-warehouse',
    endpoints: 'endpoints',
    'error tracking': 'error-tracking',
    experiments: 'experiments',
    'feature flags': 'feature-flags',
    'posthog ai': 'posthog-ai',
    'product analytics': 'product-analytics',
    'session replay': 'session-replay',
    surveys: 'surveys',
    'web analytics': 'web-analytics',
    workflows: 'workflows',
}

export const questionsTagForLabel = (label?: string) =>
    label ? TAG_FOR_DOCS_TOPIC_LABEL[label.trim().toLowerCase()] : undefined

export const questionsTagFilter = (tagSlug: string) => ({
    forumTags: { slug: { $eq: tagSlug }, topic: { slug: { $eq: QUESTIONS_TOPIC_SLUG } } },
})

type PopulatedForumTag = { attributes: { slug: string; topic?: { data?: { attributes?: { slug?: string } } | null } } }

export const questionsTagPopulate = { fields: ['label', 'slug'], populate: { topic: { fields: ['slug'] } } }

// The client twin of questionsTagFilter; it needs the tags read with questionsTagPopulate.
export const hasQuestionsTag = (tags: PopulatedForumTag[] | undefined, tagSlug: string) =>
    (tags ?? []).some(
        ({ attributes }) =>
            attributes.slug === tagSlug && attributes.topic?.data?.attributes?.slug === QUESTIONS_TOPIC_SLUG
    )

export const questionsTagFeedPath = (tagSlug?: string) =>
    tagSlug ? `/forum/t/${QUESTIONS_TOPIC_SLUG}?tag=${tagSlug}` : '/forum'
