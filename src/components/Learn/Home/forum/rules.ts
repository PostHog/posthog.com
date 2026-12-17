import dayjs from 'dayjs'
import removeMarkdown from 'remove-markdown'
import type { QuestionData, StrapiRecord } from 'lib/strapi'
import type { VolumeWithForumTag } from '../YourLearning'

/**
 * The forum rules of the Learn forum page (`LearnForum.tsx`) and Thank you (`Helpers.tsx`): who counts as community,
 * which reply to quote, and how threads and repliers rank. They are pure functions, so `rules.test.ts` runs them with
 * `node --test`. Keep this file free of path-alias imports, which `node --test` cannot resolve.
 */

/** Both sections read the threads active in the last 30 days, in pages of 100, up to 10 pages. */
export const WINDOW_DAYS = 30
export const THREADS_PER_PAGE = 100
export const MAX_THREAD_PAGES = 10
/** This week, on the forum page. */
export const WEEK_DAYS = 7
/** Trending for you picks threads about a guide the reader started, active in the last 14 days. */
export const TRENDING_GUIDE_DAYS = 14
export const TRENDING_LIMIT = 4
/** A reply of 80 characters or more (after `quoteOf`) is substantive: quoted first, and the only kind Thank you thanks. */
export const MIN_REPLY_LENGTH = 80
/** A quote is cut to 220 characters, read from the first 2,000 of the reply. */
export const QUOTE_LENGTH = 220
export const QUOTE_SOURCE_LENGTH = 2000
/** Top repliers this month shows 3. */
export const PODIUM_SIZE = 3
/** Thank you shows up to 4 cards, each naming up to 2 members by name. */
export const THANKS_LIMIT = 4
export const NAMED_HELPED_LIMIT = 2
/** Thank you leaves out replies in #introductions. */
export const INTRODUCTIONS_TOPIC_SLUG = 'introductions'

const MENTION_ID = /@([\w-]+)\/\d+/g

// lib/strapi types teams as an array and leaves out startDate, but the API returns teams as { data: [...] }.
export type StaffMarkers = { teams?: { data?: unknown[] }; startDate?: string | null }

export type ForumPost = StrapiRecord<QuestionData>
export type Replier = StrapiRecord<
    StaffMarkers & {
        firstName?: string | null
        lastName?: string | null
        gravatarURL?: string | null
        avatar?: { data?: unknown }
    }
>
export type ReplyOnThread = { replyId: number; createdAt: string; body: string; replier: Replier; post: ForumPost }
export type ActiveThread = { post: ForumPost; replies: ReplyOnThread[] }
export type TrendingThread = { post: ForumPost; reason: string; replies: ReplyOnThread[] }
export type TopReplier = { replier: Replier; replies: ReplyOnThread[] }
export type Asker = NonNullable<NonNullable<ForumPost['attributes']['profile']>['data']>
export type Thanks = {
    replier: Replier
    helpedNames: string[]
    helpedProfiles: Asker[]
    quotedReply: ReplyOnThread
    isAnswer: boolean
}

/** A PostHog team member: on a team, or with a start date. */
export function isStaff(profileAttributes: StaffMarkers): boolean {
    return (profileAttributes.teams?.data?.length ?? 0) > 0 || !!profileAttributes.startDate
}

export function threadUrl(post: ForumPost): string {
    return `/forum/p/${post.attributes.permalink}`
}

/** A reply as plain text, with mentions as @name, cut to `length` characters at a word. */
export function quoteOf(body: string, length = QUOTE_LENGTH): string {
    const plainText = removeMarkdown(body.slice(0, QUOTE_SOURCE_LENGTH), { useImgAltText: false })
        .replace(MENTION_ID, '@$1')
        .replace(/\s+/g, ' ')
        .trim()
    if (plainText.length <= length) return plainText
    return `${plainText.slice(0, length).replace(/\s+\S*$/, '')}…`
}

/** Every reply on the threads, newest first, leaving out PostHog AI (`aiProfileId`) and replies with no profile. */
export function humanReplies(posts: ForumPost[], aiProfileId: number): ReplyOnThread[] {
    return posts
        .flatMap((post) =>
            (post.attributes.replies?.data ?? []).map(({ id, attributes }) => ({
                replyId: id,
                createdAt: attributes.createdAt,
                body: attributes.body ?? '',
                replier: attributes.profile?.data as Replier | undefined,
                post,
            }))
        )
        .filter((reply): reply is ReplyOnThread => !!reply.replier && reply.replier.id !== aiProfileId)
        .sort((first, second) => second.createdAt.localeCompare(first.createdAt))
}

// lib/strapi leaves resolvedBy out of QuestionData; the API returns it when populated.
type ResolverMarker = { resolvedBy?: { data?: { id: number } | null } }

export function isAnswerOf(reply: ReplyOnThread): boolean {
    return (reply.post.attributes as ResolverMarker).resolvedBy?.data?.id === reply.replyId
}

export function isSubstantive({ body }: ReplyOnThread): boolean {
    return quoteOf(body).length >= MIN_REPLY_LENGTH
}

/** A reply from a member who is not staff and did not start the thread. */
export function isCommunityReply({ replier, post }: ReplyOnThread): boolean {
    return !isStaff(replier.attributes) && replier.id !== post.attributes.profile?.data?.id
}

export function isOutsideIntroductions({ post }: ReplyOnThread): boolean {
    return post.attributes.forumTopic?.data?.attributes.slug !== INTRODUCTIONS_TOPIC_SLUG
}

export function repliesSince(replies: ReplyOnThread[], sinceIso: string): ReplyOnThread[] {
    return replies.filter(({ createdAt }) => createdAt >= sinceIso)
}

export function uniqueRepliers(replies: ReplyOnThread[]): Replier[] {
    const replierById = new Map<number, Replier>()
    replies.forEach(({ replier }) => replierById.set(replier.id, replier))
    return Array.from(replierById.values())
}

function repliesByPostId(replies: ReplyOnThread[]): Map<number, ReplyOnThread[]> {
    const groupedReplies = new Map<number, ReplyOnThread[]>()
    replies.forEach((reply) => {
        const threadReplies = groupedReplies.get(reply.post.id)
        if (threadReplies) {
            threadReplies.push(reply)
            return
        }
        groupedReplies.set(reply.post.id, [reply])
    })
    return groupedReplies
}

/** The threads of these replies, the most replies first. */
export function activeThreads(rankedReplies: ReplyOnThread[]): ActiveThread[] {
    return Array.from(repliesByPostId(rankedReplies).values())
        .map((threadReplies) => ({ post: threadReplies[0].post, replies: threadReplies }))
        .sort((first, second) => second.replies.length - first.replies.length)
}

/** The week's community replies, or all of the week's replies when there are none. */
export function rankedWeekReplies(weekReplies: ReplyOnThread[]): ReplyOnThread[] {
    const communityReplies = weekReplies.filter(isCommunityReply)
    return communityReplies.length > 0 ? communityReplies : weekReplies
}

/** A thread's newest substantive reply, else its newest reply. */
export function quotedReplyOf(thread: ActiveThread): ReplyOnThread {
    return thread.replies.find(isSubstantive) ?? thread.replies[0]
}

function isBetterAnswer(candidate: ReplyOnThread, current: ReplyOnThread): boolean {
    if (isAnswerOf(candidate) !== isAnswerOf(current)) return isAnswerOf(candidate)
    if (isSubstantive(candidate) !== isSubstantive(current)) return isSubstantive(candidate)
    return (candidate.post.attributes.numReplies ?? 0) > (current.post.attributes.numReplies ?? 0)
}

/** A replier's best reply: one that resolved its thread, then a substantive one, then the busiest thread's, newest on a tie. */
export function answerOfTheMonth(replierReplies: ReplyOnThread[]): ReplyOnThread {
    let answer = replierReplies[0]
    replierReplies.forEach((reply) => {
        if (isBetterAnswer(reply, answer)) answer = reply
    })
    return answer
}

/**
 * Trending for you: first the threads active in the last 14 days with the questions tag of a guide the reader
 * started, then the threads with the most community replies this week. `hasGuideTag` tells whether a thread has a
 * guide's questions tag. Threads in `hiddenPostIds` (the ones This week lists) are left out.
 */
export function trendingForYou(
    posts: ForumPost[],
    replies: ReplyOnThread[],
    guideTags: VolumeWithForumTag[],
    hiddenPostIds: Set<number>,
    hasGuideTag: (post: ForumPost, forumTag: string) => boolean
): TrendingThread[] {
    const allRepliesByPostId = repliesByPostId(replies)
    const weekCommunityRepliesByPostId = repliesByPostId(
        repliesSince(replies, dayjs().subtract(WEEK_DAYS, 'day').toISOString()).filter(isCommunityReply)
    )
    const guideSince = dayjs().subtract(TRENDING_GUIDE_DAYS, 'day').toISOString()
    const shownPosts = posts.filter(
        (post) => !hiddenPostIds.has(post.id) && !!post.attributes.subject?.trim() && allRepliesByPostId.has(post.id)
    )
    const byReplyCount = (countByPost: Map<number, ReplyOnThread[]>) => (first: ForumPost, second: ForumPost) =>
        (countByPost.get(second.id)?.length ?? 0) - (countByPost.get(first.id)?.length ?? 0)

    const guidePicks = shownPosts
        .filter((post) => post.attributes.activeAt >= guideSince)
        .flatMap((post) => {
            const guideTag = guideTags.find(({ forumTag }) => hasGuideTag(post, forumTag))
            return guideTag ? [{ post, reason: guideTag.volume.title }] : []
        })
        .sort((first, second) => byReplyCount(allRepliesByPostId)(first.post, second.post))
    const pickedPostIds = new Set(guidePicks.map(({ post }) => post.id))
    const busyPicks = shownPosts
        .filter((post) => !pickedPostIds.has(post.id) && weekCommunityRepliesByPostId.has(post.id))
        .sort(byReplyCount(weekCommunityRepliesByPostId))
        .map((post) => ({ post, reason: 'Builders are talking' }))

    return [...guidePicks, ...busyPicks]
        .slice(0, TRENDING_LIMIT)
        .map((pick) => ({ ...pick, replies: allRepliesByPostId.get(pick.post.id) ?? [] }))
}

/** The community replies, grouped by replier, in the order each replier first appears. */
export function communityRepliesByReplier(replies: ReplyOnThread[]): ReplyOnThread[][] {
    const repliesByReplierId = new Map<number, ReplyOnThread[]>()
    replies
        .filter(isCommunityReply)
        .forEach((reply) =>
            repliesByReplierId.set(reply.replier.id, [...(repliesByReplierId.get(reply.replier.id) ?? []), reply])
        )
    return Array.from(repliesByReplierId.values())
}

/** The 3 members with the most community replies. */
export function topRepliers(replies: ReplyOnThread[]): TopReplier[] {
    return communityRepliesByReplier(replies)
        .map((replierReplies) => ({ replier: replierReplies[0].replier, replies: replierReplies }))
        .sort((first, second) => second.replies.length - first.replies.length)
        .slice(0, PODIUM_SIZE)
}

/** One Thank you card: the members a replier helped, and their resolving reply, else their newest. */
export function thanksFor(replierReplies: ReplyOnThread[]): Thanks {
    const namedAskers = replierReplies.map(({ post }) => post.attributes.profile?.data?.attributes.firstName ?? '')
    const askerNames = [...namedAskers.filter(Boolean), ...namedAskers.filter((name) => !name).map(() => 'a member')]
    const quotedReply = replierReplies.find(isAnswerOf) ?? replierReplies[0]
    const namedAskerById = new Map<number, Asker>()
    replierReplies.forEach(({ post }) => {
        const asker = post.attributes.profile?.data
        if (asker?.attributes.firstName) namedAskerById.set(asker.id, asker)
    })
    return {
        replier: quotedReply.replier,
        helpedNames: Array.from(new Set(askerNames)),
        helpedProfiles: Array.from(namedAskerById.values()),
        quotedReply,
        isAnswer: isAnswerOf(quotedReply),
    }
}

/**
 * The Thank you cards: community replies outside #introductions, grouped by replier. Only substantive replies count,
 * unless there are none. The cards whose quoted reply is newest come first, up to 4.
 */
export function thankYouList(replies: ReplyOnThread[]): Thanks[] {
    const eligibleReplies = replies.filter(isOutsideIntroductions).filter(isCommunityReply)
    const substantiveReplies = eligibleReplies.filter(isSubstantive)
    return communityRepliesByReplier(substantiveReplies.length > 0 ? substantiveReplies : eligibleReplies)
        .map(thanksFor)
        .sort((first, second) => second.quotedReply.createdAt.localeCompare(first.quotedReply.createdAt))
        .slice(0, THANKS_LIMIT)
}

/** "Ann and Bo", or "Ann, Bo, and 2 more". */
export function helpedLine(helpedNames: string[]): string {
    if (helpedNames.length <= NAMED_HELPED_LIMIT) return helpedNames.join(' and ')
    return `${helpedNames.slice(0, NAMED_HELPED_LIMIT).join(', ')}, and ${helpedNames.length - NAMED_HELPED_LIMIT} more`
}
