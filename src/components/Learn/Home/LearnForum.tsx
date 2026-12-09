import React, { useState } from 'react'
import dayjs from 'dayjs'
import removeMarkdown from 'remove-markdown'
import { IconPlus } from '@posthog/icons'
import { AI_PROFILE_ID, feedFields, feedPopulate } from 'components/Forum/hooks'
import { ProfileAvatar } from 'components/Forum/PostRow'
import { hasQuestionsTag, questionsTagPopulate } from 'components/Forum/questionTags'
import Link from 'components/Link'
import OSButton from 'components/OSButton'
import { useQuestions } from 'hooks/useQuestions'
import { QuestionData, StrapiRecord } from 'lib/strapi'
import { isStaff, StaffMarkers, staffMarkerPopulate } from './OpenConversations'
import { timeAgo } from './RecentDiscordConvos'
import { PUBLISHED_POCKET_GUIDE_VOLUMES } from '../../../constants/pocketGuides'
import {
    GuideProgress,
    useIsHydrated,
    VolumeWithForumTag,
    volumesWithForumTags,
    WithGuideProgress,
} from './YourLearning'

type ForumPost = StrapiRecord<QuestionData>
type Replier = StrapiRecord<
    StaffMarkers & {
        firstName?: string | null
        lastName?: string | null
        gravatarURL?: string | null
        avatar?: { data?: unknown }
    }
>
type ReplyOnThread = { replyId: number; createdAt: string; body: string; replier: Replier; post: ForumPost }

const THREAD_LIMIT = 100
const WINDOW_DAYS = 30
const WEEK_DAYS = 7
const HOT_THREAD_HOURS = 24
const HOT_REPLY_LIMIT = 3
const TICKER_REPLY_LIMIT = 12
const FACE_LIMIT = 8
const QUOTE_LENGTH = 220
const QUOTE_SOURCE_LENGTH = 2000
const TRENDING_LIMIT = 4
const TRENDING_GUIDE_DAYS = 14
const TRENDING_VOICE_LIMIT = 3
const TAPES = [
    'bg-brand-lemon -rotate-2',
    'bg-brand-teal rotate-1',
    'bg-brand-coral -rotate-1',
    'bg-brand-purple rotate-2',
]

const MENTION_ID = /@([\w-]+)\/\d+/g

const TICKER_KEYFRAMES = '@keyframes learn-forum-ticker { to { transform: translateX(-50%) } }'

const replyPopulate = {
    fields: ['createdAt', 'body'],
    populate: {
        profile: {
            fields: ['firstName', 'lastName', 'color', 'gravatarURL', ...staffMarkerPopulate.fields],
            populate: { avatar: { fields: ['url'] }, ...staffMarkerPopulate.populate },
        },
    },
}

function threadUrl(post: ForumPost): string {
    return `/forum/p/${post.attributes.permalink}`
}

function firstName(replier: Replier): string {
    return replier.attributes.firstName || 'Anonymous'
}

function hasPhoto(replier: Replier): boolean {
    return !!replier.attributes.gravatarURL || !!replier.attributes.avatar?.data
}

function quoteOf(body: string): string {
    const plainText = removeMarkdown(body.slice(0, QUOTE_SOURCE_LENGTH), { useImgAltText: false })
        .replace(MENTION_ID, '@$1')
        .replace(/\s+/g, ' ')
        .trim()
    if (plainText.length <= QUOTE_LENGTH) return plainText
    return `${plainText.slice(0, QUOTE_LENGTH).replace(/\s+\S*$/, '')}…`
}

function humanReplies(posts: ForumPost[]): ReplyOnThread[] {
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
        .filter((reply): reply is ReplyOnThread => !!reply.replier && reply.replier.id !== AI_PROFILE_ID)
        .sort((first, second) => second.createdAt.localeCompare(first.createdAt))
}

function isCommunityReply({ replier, post }: ReplyOnThread): boolean {
    return !isStaff(replier.attributes) && replier.id !== post.attributes.profile?.data?.id
}

function repliesSince(replies: ReplyOnThread[], sinceIso: string): ReplyOnThread[] {
    return replies.filter(({ createdAt }) => createdAt >= sinceIso)
}

function uniqueRepliers(replies: ReplyOnThread[]): Replier[] {
    const replierById = new Map<number, Replier>()
    replies.forEach(({ replier }) => replierById.set(replier.id, replier))
    return Array.from(replierById.values())
}

type HotThread = { post: ForumPost; replyCount: number; latestReplies: ReplyOnThread[] }

function busiestThread(recentReplies: ReplyOnThread[]): HotThread | undefined {
    const [busiestReplies] = Array.from(repliesByPostId(recentReplies).values()).sort(
        (first, second) => second.length - first.length
    )
    if (!busiestReplies) return undefined
    return {
        post: busiestReplies[0].post,
        replyCount: busiestReplies.length,
        latestReplies: busiestReplies.slice(0, HOT_REPLY_LIMIT),
    }
}

type TrendingThread = { post: ForumPost; reason: string; replies: ReplyOnThread[] }

function repliesByPostId(replies: ReplyOnThread[]): Map<number, ReplyOnThread[]> {
    const groupedReplies = new Map<number, ReplyOnThread[]>()
    replies.forEach((reply) => groupedReplies.set(reply.post.id, [...(groupedReplies.get(reply.post.id) ?? []), reply]))
    return groupedReplies
}

function startedGuideTags(guides: GuideProgress[]): VolumeWithForumTag[] {
    return volumesWithForumTags(
        guides.filter(({ readChapterCount }) => readChapterCount > 0).map(({ volume }) => volume)
    )
}

function trendingForYou(
    posts: ForumPost[],
    replies: ReplyOnThread[],
    guideTags: VolumeWithForumTag[],
    hiddenPostId?: number
): TrendingThread[] {
    const allRepliesByPostId = repliesByPostId(replies)
    const weekCommunityRepliesByPostId = repliesByPostId(
        repliesSince(replies, dayjs().subtract(WEEK_DAYS, 'day').toISOString()).filter(isCommunityReply)
    )
    const guideSince = dayjs().subtract(TRENDING_GUIDE_DAYS, 'day').toISOString()
    const shownPosts = posts.filter(
        (post) => post.id !== hiddenPostId && !!post.attributes.subject?.trim() && allRepliesByPostId.has(post.id)
    )
    const byReplyCount = (countByPost: Map<number, ReplyOnThread[]>) => (first: ForumPost, second: ForumPost) =>
        (countByPost.get(second.id)?.length ?? 0) - (countByPost.get(first.id)?.length ?? 0)

    const guidePicks = shownPosts
        .filter((post) => post.attributes.activeAt >= guideSince)
        .flatMap((post) => {
            const guideTag = guideTags.find(({ forumTag }) =>
                hasQuestionsTag(post.attributes.forumTags?.data as Parameters<typeof hasQuestionsTag>[0], forumTag)
            )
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

function Avatar({ replier, size = 'size-6' }: { replier: Replier; size?: string }): JSX.Element {
    return <ProfileAvatar profile={replier} className={size} photoOnly />
}

function FaceStack({ builders }: { builders: Replier[] }): JSX.Element {
    const shownBuilders = [...builders].sort((first, second) => Number(hasPhoto(second)) - Number(hasPhoto(first)))
    return (
        <ul className="m-0 flex list-none -space-x-1.5 p-0">
            {shownBuilders.slice(0, FACE_LIMIT).map((builder) => (
                <li key={builder.id} title={firstName(builder)}>
                    <Avatar replier={builder} />
                </li>
            ))}
        </ul>
    )
}

function WeekStrip({ weekReplies, isLoaded }: { weekReplies: ReplyOnThread[]; isLoaded: boolean }): JSX.Element {
    const threadCount = new Set(weekReplies.map(({ post }) => post.id)).size
    const builders = uniqueRepliers(weekReplies.filter(isCommunityReply))
    return (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-primary px-6 py-3 text-sm">
            <span className="text-xs font-bold uppercase tracking-widest text-secondary">This week</span>
            {!isLoaded && <span className="h-[1lh] w-48 rounded-sm bg-accent @2xl:h-6 @2xl:w-80" aria-hidden />}
            {isLoaded && (
                <>
                    <span>
                        <strong className="tabular-nums">{weekReplies.length}</strong>{' '}
                        {weekReplies.length === 1 ? 'reply' : 'replies'}
                    </span>
                    <span>
                        <strong className="tabular-nums">{threadCount}</strong>{' '}
                        {threadCount === 1 ? 'thread' : 'threads'}
                    </span>
                    {builders.length > 0 && (
                        <span className="flex items-center gap-2">
                            <span className="hidden h-6 items-center @2xl:flex">
                                <FaceStack builders={builders} />
                            </span>
                            <span>
                                <strong className="tabular-nums">{builders.length}</strong>{' '}
                                {builders.length === 1 ? 'builder' : 'builders'}
                            </span>
                        </span>
                    )}
                </>
            )}
        </div>
    )
}

function ReplyCard({ reply }: { reply: ReplyOnThread }): JSX.Element {
    return (
        <li className="flex">
            <Link
                to={threadUrl(reply.post)}
                className="flex w-full flex-col gap-3 rounded-md border border-transparent bg-accent p-4 !text-primary !no-underline hover:border-primary"
            >
                <span className="line-clamp-3 min-h-[3lh] text-[15px] leading-snug">
                    &ldquo;{quoteOf(reply.body)}&rdquo;
                </span>
                <span className="mt-auto flex h-7 items-center gap-2 text-sm">
                    <Avatar replier={reply.replier} />
                    <strong>{firstName(reply.replier)}</strong>
                    <span className="text-xs text-secondary">{timeAgo(reply.createdAt)}</span>
                </span>
            </Link>
        </li>
    )
}

function HotThreadBlock({ hotThread, windowLabel }: { hotThread: HotThread; windowLabel: string }): JSX.Element {
    return (
        <div className="px-6 py-8 text-center">
            <p className="m-0 text-xs font-bold uppercase tracking-widest text-secondary">
                Busiest thread · {hotThread.replyCount} {hotThread.replyCount === 1 ? 'reply' : 'replies'} {windowLabel}
            </p>
            <h3 className="m-0 mt-1 truncate text-2xl font-bold @3xl:text-4xl">
                <Link to={threadUrl(hotThread.post)} className="!text-primary hover:underline">
                    {hotThread.post.attributes.subject}
                </Link>
            </h3>
            <ul className="m-0 mt-6 grid list-none gap-3 p-0 text-left @3xl:grid-cols-3">
                {hotThread.latestReplies.map((reply) => (
                    <ReplyCard key={reply.replyId} reply={reply} />
                ))}
            </ul>
        </div>
    )
}

function HotThreadPlaceholder(): JSX.Element {
    return (
        <div className="px-6 py-8" aria-hidden>
            <div className="mx-auto h-4 w-56 rounded-sm bg-accent" />
            <div className="mx-auto mt-1 h-8 w-2/3 rounded-sm bg-accent @3xl:h-10" />
            <div className="mt-6 grid gap-3 @3xl:grid-cols-3">
                {Array.from({ length: HOT_REPLY_LIMIT }, (_, position) => (
                    <div
                        key={position}
                        className="flex flex-col gap-3 rounded-md border border-transparent bg-accent p-4"
                    >
                        <span className="block min-h-[3lh] text-[15px] leading-snug" />
                        <span className="block h-7" />
                    </div>
                ))}
            </div>
        </div>
    )
}

function TickerItems({ replies, isCopy = false }: { replies: ReplyOnThread[]; isCopy?: boolean }): JSX.Element {
    return (
        <ul className="m-0 flex shrink-0 list-none items-center p-0" aria-hidden={isCopy || undefined}>
            {replies.map((reply) => (
                <li key={reply.replyId} className="border-r border-primary px-5 text-sm">
                    <Link
                        to={threadUrl(reply.post)}
                        tabIndex={isCopy ? -1 : undefined}
                        className="flex items-center gap-2 whitespace-nowrap !text-primary !no-underline [&:hover_.thread]:underline"
                    >
                        <Avatar replier={reply.replier} />
                        <strong>{firstName(reply.replier)}</strong>
                        <span className="text-secondary">replied to</span>
                        <span className="thread font-semibold">{reply.post.attributes.subject}</span>
                        <span className="text-xs tabular-nums text-secondary">{timeAgo(reply.createdAt)}</span>
                    </Link>
                </li>
            ))}
        </ul>
    )
}

function Ticker({ replies }: { replies: ReplyOnThread[] }): JSX.Element {
    return (
        <div className="flex h-12 items-center border-t border-primary bg-accent">
            {replies.length > 0 && (
                <div className="group w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)]">
                    <style>{TICKER_KEYFRAMES}</style>
                    <div className="flex w-max [animation:learn-forum-ticker_60s_linear_infinite] group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused] motion-reduce:[animation:none]">
                        <TickerItems replies={replies} />
                        <TickerItems replies={replies} isCopy />
                    </div>
                </div>
            )}
        </div>
    )
}

function TrendingCard({ thread, tape }: { thread: TrendingThread; tape: string }): JSX.Element {
    const voices = uniqueRepliers(thread.replies).slice(0, TRENDING_VOICE_LIMIT)
    return (
        <li className="flex">
            <Link
                to={threadUrl(thread.post)}
                className="relative flex w-full flex-col rounded-md border border-primary bg-primary p-4 pt-5 !text-primary !no-underline hover:border-secondary"
            >
                <span
                    className={`absolute -top-3 left-3 max-w-[calc(100%-1.5rem)] truncate px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-black shadow-sm ${tape}`}
                >
                    {thread.reason}
                </span>
                <span className="line-clamp-2 min-h-[2lh] text-[15px] font-bold leading-snug">
                    {thread.post.attributes.subject}
                </span>
                <span className="mt-auto flex h-10 items-end justify-between gap-2">
                    <span className="flex -space-x-1.5">
                        {voices.map((voice) => (
                            <Avatar key={voice.id} replier={voice} />
                        ))}
                    </span>
                    <span className="text-xs tabular-nums text-secondary">
                        {thread.replies.length} {thread.replies.length === 1 ? 'reply' : 'replies'}
                    </span>
                </span>
            </Link>
        </li>
    )
}

const trendingGridClassName =
    'm-0 mt-6 grid list-none grid-cols-1 gap-x-4 gap-y-7 p-0 @2xl:grid-cols-2 @4xl:grid-cols-4'

function TrendingForYou({
    posts,
    replies,
    guides,
    hiddenPostId,
    isLoaded,
}: {
    posts: ForumPost[]
    replies: ReplyOnThread[]
    guides: GuideProgress[]
    hiddenPostId?: number
    isLoaded: boolean
}): JSX.Element | null {
    const threads = trendingForYou(posts, replies, startedGuideTags(guides), hiddenPostId)
    if (isLoaded && threads.length === 0) return null
    return (
        <section className="mt-12">
            <h2 className="m-0 text-xl font-bold">Trending for you</h2>
            <ul className={trendingGridClassName}>
                {!isLoaded &&
                    TAPES.map((tape) => (
                        <li key={tape} aria-hidden className="flex flex-col rounded-md border border-primary p-4 pt-5">
                            <span className="block min-h-[2lh] text-[15px] leading-snug" />
                            <span className="block h-10" />
                        </li>
                    ))}
                {isLoaded &&
                    threads.map((thread, position) => (
                        <TrendingCard key={thread.post.id} thread={thread} tape={TAPES[position]} />
                    ))}
            </ul>
        </section>
    )
}

function hotThreadOf(replies: ReplyOnThread[]): { hotThread?: HotThread; windowLabel: string } {
    const lastDayThread = busiestThread(repliesSince(replies, dayjs().subtract(HOT_THREAD_HOURS, 'hour').toISOString()))
    if (lastDayThread) return { hotThread: lastDayThread, windowLabel: 'in the last day' }
    return {
        hotThread: busiestThread(repliesSince(replies, dayjs().subtract(WEEK_DAYS, 'day').toISOString())),
        windowLabel: 'this week',
    }
}

function Briefing({
    replies,
    hotThread,
    windowLabel,
    isLoaded,
    hasFailed,
}: {
    replies: ReplyOnThread[]
    hotThread?: HotThread
    windowLabel: string
    isLoaded: boolean
    hasFailed: boolean
}): JSX.Element {
    if (hasFailed) {
        return (
            <p className="m-0 rounded-md border border-dashed border-primary p-6 text-center text-secondary">
                The latest replies didn't load. They are all in the{' '}
                <Link to="/forum" className="font-semibold text-red dark:text-yellow">
                    forum
                </Link>
                .
            </p>
        )
    }
    const weekReplies = repliesSince(replies, dayjs().subtract(WEEK_DAYS, 'day').toISOString())
    return (
        <div className="overflow-hidden rounded-md border border-primary bg-primary">
            <WeekStrip weekReplies={weekReplies} isLoaded={isLoaded} />
            {!isLoaded && <HotThreadPlaceholder />}
            {isLoaded && hotThread && <HotThreadBlock hotThread={hotThread} windowLabel={windowLabel} />}
            {isLoaded && !hotThread && (
                <p className="m-0 px-6 py-8 text-center text-secondary">No replies this week yet.</p>
            )}
            <Ticker replies={replies.slice(0, TICKER_REPLY_LIMIT)} />
        </div>
    )
}

export default function LearnForum(): JSX.Element {
    const activeSince = dayjs().subtract(WINDOW_DAYS, 'day').startOf('day').toISOString()
    const { questions, isFirstLoad, hasFailed } = useQuestions({
        limit: THREAD_LIMIT,
        sort: ['activeAt:desc', 'id:desc'],
        fields: feedFields,
        populate: { ...feedPopulate, forumTags: questionsTagPopulate, replies: replyPopulate },
        filters: { activeAt: { $gte: activeSince } },
    })
    // SWR retries a failed request with isLoading true again, so the first settle decides the state.
    const [hasSettled, setHasSettled] = useState(false)
    if (!isFirstLoad && !hasFailed && !hasSettled) setHasSettled(true)

    const isHydrated = useIsHydrated()
    const replies = humanReplies(questions.data)
    const { hotThread, windowLabel } = hotThreadOf(replies)
    const hasLoadFailed = hasFailed && !hasSettled

    return (
        <section className="leading-normal">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="m-0 text-xl font-bold leading-7">Live on the forum</h2>
                <div className="flex items-center gap-3">
                    <Link to="/forum" className="text-sm font-semibold text-primary hover:underline">
                        Open the forum &rarr;
                    </Link>
                    <OSButton variant="primary" size="md" icon={<IconPlus />} to="/forum/new">
                        Start a thread
                    </OSButton>
                </div>
            </div>
            <div className="mt-4">
                <Briefing
                    replies={replies}
                    hotThread={hotThread}
                    windowLabel={windowLabel}
                    isLoaded={hasSettled}
                    hasFailed={hasLoadFailed}
                />
            </div>
            {isHydrated && !hasLoadFailed && (
                <WithGuideProgress volumes={PUBLISHED_POCKET_GUIDE_VOLUMES}>
                    {(guides) => (
                        <TrendingForYou
                            posts={questions.data}
                            replies={replies}
                            guides={guides}
                            hiddenPostId={hotThread?.post.id}
                            isLoaded={hasSettled}
                        />
                    )}
                </WithGuideProgress>
            )}
        </section>
    )
}
