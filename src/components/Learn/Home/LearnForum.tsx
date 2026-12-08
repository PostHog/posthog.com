import React, { useState } from 'react'
import dayjs from 'dayjs'
import { navigate } from 'gatsby'
import { IconPlus } from '@posthog/icons'
import { AI_PROFILE_ID, feedFields, feedPopulate, useForumTopics } from 'components/Forum/hooks'
import PostRow, { ProfileAvatar } from 'components/Forum/PostRow'
import { QUESTIONS_TOPIC_SLUG, questionsTagFeedPath, questionsTagFilter } from 'components/Forum/questionTags'
import Link from 'components/Link'
import OSButton from 'components/OSButton'
import { Select } from 'components/RadixUI/Select'
import useProduct from 'hooks/useProduct'
import { useQuestions } from 'hooks/useQuestions'
import { QuestionData, StrapiRecord } from 'lib/strapi'
import { PUBLISHED_POCKET_GUIDE_VOLUMES } from '../../../constants/pocketGuides'
import { ConversationRowPlaceholder, isStaff, StaffMarkers, staffMarkerPopulate } from './OpenConversations'
import { volumesWithForumTags } from './YourLearning'

type ForumPost = StrapiRecord<QuestionData>
type Replier = StrapiRecord<StaffMarkers & { firstName?: string | null; lastName?: string | null }>
type ThankedHelper = { replier: Replier; post: ForumPost }

const THREAD_LIMIT = 100
const MAX_AGE_DAYS = 180
const SHOWN_RECENT_THREAD_LIMIT = 10
const PLACEHOLDER_ROW_COUNT = 3
const ALL_GUIDES = 'all'
const GUIDE_TAGS = volumesWithForumTags(PUBLISHED_POCKET_GUIDE_VOLUMES)
const GUIDE_TAG_SLUGS = GUIDE_TAGS.map(({ forumTag }) => forumTag)

const replyPopulate = {
    fields: ['id'],
    populate: {
        profile: {
            fields: ['firstName', 'lastName', 'color', 'gravatarURL', ...staffMarkerPopulate.fields],
            populate: { avatar: { fields: ['url'] }, ...staffMarkerPopulate.populate },
        },
    },
}

const listClassName =
    'm-0 mt-3 list-none overflow-hidden rounded-md border border-primary bg-primary p-0 leading-normal [&>li:last-child]:border-b-0'

function humanRepliers(post: ForumPost): Replier[] {
    const authorId = post.attributes.profile?.data?.id
    return (post.attributes.replies?.data ?? [])
        .map(({ attributes }) => attributes.profile?.data as Replier | undefined)
        .filter((replier): replier is Replier => !!replier && replier.id !== authorId && replier.id !== AI_PROFILE_ID)
}

function isUnanswered(post: ForumPost): boolean {
    const { resolved, locked, profile, replies } = post.attributes
    const authorId = profile?.data?.id
    const hasReplyFromOthers = (replies?.data ?? []).some(
        ({ attributes }) => attributes.profile?.data && attributes.profile.data.id !== authorId
    )
    return !resolved && !locked && !hasReplyFromOthers
}

function oldestFirst(posts: ForumPost[]): ForumPost[] {
    return [...posts].sort((first, second) => first.attributes.createdAt.localeCompare(second.attributes.createdAt))
}

function displayName(replier: Replier): string {
    return [replier.attributes.firstName, replier.attributes.lastName].filter(Boolean).join(' ') || 'Anonymous'
}

function thankedHelpers(postsByLatestActivity: ForumPost[]): ThankedHelper[] {
    const helperByProfileId = new Map<number, ThankedHelper>()
    postsByLatestActivity.forEach((post) =>
        humanRepliers(post).forEach((replier) => {
            if (helperByProfileId.has(replier.id) || isStaff(replier.attributes)) return
            helperByProfileId.set(replier.id, { replier, post })
        })
    )
    return Array.from(helperByProfileId.values()).sort((first, second) =>
        displayName(first.replier).localeCompare(displayName(second.replier), 'en', { sensitivity: 'accent' })
    )
}

function guideTagIds(posts: ForumPost[]): number[] {
    return posts
        .flatMap((post) => post.attributes.forumTags?.data ?? [])
        .filter((tag) => GUIDE_TAG_SLUGS.includes(tag.attributes.slug))
        .map((tag) => tag.id)
}

function ThreadList({
    posts,
    hasSettled,
    shownTagIds,
    emptyLine,
}: {
    posts: ForumPost[]
    hasSettled: boolean
    shownTagIds: number[]
    emptyLine: string
}): JSX.Element {
    if (hasSettled && posts.length === 0) {
        return (
            <p className="m-0 mt-3 rounded-md border border-dashed border-primary p-6 text-center text-secondary">
                {emptyLine}
            </p>
        )
    }
    return (
        <ul className={listClassName}>
            {!hasSettled &&
                Array.from({ length: PLACEHOLDER_ROW_COUNT }, (_, position) => (
                    <ConversationRowPlaceholder key={position} />
                ))}
            {posts.map((post) => (
                <PostRow key={post.id} post={post} showTopic={false} showPin={false} filterTagIds={shownTagIds} />
            ))}
        </ul>
    )
}

function Thanks({ helpers }: { helpers: ThankedHelper[] }): JSX.Element | null {
    if (helpers.length === 0) return null
    return (
        <section className="mt-10">
            <h3 className="m-0 text-lg font-bold">Thank you</h3>
            <ul className="m-0 mt-3 grid list-none grid-cols-1 gap-3 p-0 @md:grid-cols-2 @3xl:grid-cols-3">
                {helpers.map(({ replier, post }) => (
                    <li key={replier.id}>
                        <Link
                            to={`/forum/p/${post.attributes.permalink}`}
                            className="flex items-center gap-3 rounded-md border border-primary bg-primary p-3 !no-underline hover:bg-accent"
                        >
                            <ProfileAvatar profile={replier} className="size-8" />
                            <span className="flex min-w-0 flex-col">
                                <span className="truncate text-sm font-bold text-primary">{displayName(replier)}</span>
                                <span className="truncate text-[13px] text-secondary">{post.attributes.subject}</span>
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    )
}

export default function LearnForum(): JSX.Element {
    const products = useProduct() as any[]
    const { topics } = useForumTopics()
    const [selectedGuideId, setSelectedGuideId] = useState(ALL_GUIDES)
    const selectedGuide = GUIDE_TAGS.find(({ volume }) => volume.id === selectedGuideId)
    const shownGuideTags = selectedGuide ? [selectedGuide] : GUIDE_TAGS
    const createdSince = dayjs().subtract(MAX_AGE_DAYS, 'day').startOf('day').toISOString()
    const { questions, hasMore, isFirstLoad, isSwitching, hasFailed } = useQuestions({
        limit: THREAD_LIMIT,
        sort: ['activeAt:desc', 'id:desc'],
        fields: feedFields,
        populate: { ...feedPopulate, replies: replyPopulate },
        keepPreviousData: true,
        filters: {
            $and: [
                { $or: shownGuideTags.map(({ forumTag }) => questionsTagFilter(forumTag)) },
                { createdAt: { $gte: createdSince } },
            ],
        },
    })
    // SWR retries a failed request with isLoading true again, so the first settle decides the state.
    const [hasSettled, setHasSettled] = useState(false)
    if (!isFirstLoad && !hasFailed && !hasSettled) setHasSettled(true)

    const posts = questions.data
    const unansweredPosts = oldestFirst(posts.filter(isUnanswered))
    const recentPosts = posts.filter((post) => !isUnanswered(post)).slice(0, SHOWN_RECENT_THREAD_LIMIT)
    const shownTagIds = selectedGuide ? [] : guideTagIds(posts)
    const questionsTopicId = topics.find((topic) => topic.attributes.slug === QUESTIONS_TOPIC_SLUG)?.id
    const guideIcon = (productHandle?: string) => {
        const product = products.find(({ handle }) => handle === productHandle)
        return product?.Icon ? <product.Icon className={`size-4 shrink-0 text-${product.color}`} /> : null
    }

    return (
        <section className="leading-normal">
            <div className="flex items-baseline justify-between gap-4">
                <h2 className="m-0 text-xl font-bold leading-7">Forum</h2>
                <Link
                    to={questionsTagFeedPath(selectedGuide?.forumTag)}
                    className="shrink-0 whitespace-nowrap text-sm font-semibold text-primary hover:underline"
                >
                    Forum &rarr;
                </Link>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-2">
                <Select
                    groups={[
                        {
                            label: '',
                            items: [
                                { value: ALL_GUIDES, label: 'All guides' },
                                ...GUIDE_TAGS.map(({ volume }) => ({
                                    value: volume.id,
                                    label: volume.title,
                                    icon: guideIcon(volume.productHandle),
                                })),
                            ],
                        },
                    ]}
                    placeholder="Guide"
                    ariaLabel="Filter by guide"
                    className="w-48"
                    value={selectedGuideId}
                    onValueChange={setSelectedGuideId}
                    dataScheme="primary"
                />
                <OSButton
                    variant="primary"
                    size="md"
                    icon={<IconPlus />}
                    className="ml-auto"
                    onClick={() => navigate('/forum/new', { state: { topicId: questionsTopicId } })}
                >
                    Ask about a guide
                </OSButton>
            </div>
            {hasFailed ? (
                <p className="m-0 mt-8 rounded-md border border-dashed border-primary p-6 text-center text-secondary">
                    The guide threads didn't load. They are all in the{' '}
                    <Link to="/forum" className="font-semibold text-red dark:text-yellow">
                        forum
                    </Link>
                    .
                </p>
            ) : (
                <div className={`transition-opacity ${isSwitching ? 'opacity-60' : ''}`}>
                    <section className="mt-8">
                        <div className="flex items-baseline gap-3">
                            <h3 className="m-0 text-lg font-bold">Unanswered</h3>
                            {hasSettled && (
                                <span className="text-sm text-secondary">
                                    {hasMore && 'At least '}
                                    {unansweredPosts.length} {unansweredPosts.length === 1 ? 'thread' : 'threads'}
                                </span>
                            )}
                        </div>
                        <ThreadList
                            posts={unansweredPosts}
                            hasSettled={hasSettled}
                            shownTagIds={shownTagIds}
                            emptyLine={
                                hasMore
                                    ? `Each of the ${THREAD_LIMIT} most recently active guide threads has a reply.`
                                    : 'Every recent guide thread has a reply.'
                            }
                        />
                    </section>
                    {hasSettled && (
                        <>
                            <section className="mt-10">
                                <h3 className="m-0 text-lg font-bold">Recently active</h3>
                                <ThreadList
                                    posts={recentPosts}
                                    hasSettled={hasSettled}
                                    shownTagIds={shownTagIds}
                                    emptyLine="No threads about this guide yet."
                                />
                            </section>
                            <Thanks helpers={thankedHelpers(posts)} />
                        </>
                    )}
                </div>
            )}
        </section>
    )
}
