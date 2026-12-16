import React, { useState } from 'react'
import dayjs from 'dayjs'
import { graphql, useStaticQuery } from 'gatsby'
import { IconArrowRight, IconPlus } from '@posthog/icons'
import { AI_PROFILE_ID, feedFields, feedPopulate } from 'components/Forum/hooks'
import { ProfileAvatar } from 'components/Forum/PostRow'
import { hasQuestionsTag, questionsTagPopulate } from 'components/Forum/questionTags'
import Link from 'components/Link'
import OSButton from 'components/OSButton'
import Tape from 'components/PostsIndex/Tape'
import { RoughAnnotation } from 'components/UI/RoughAnnotation'
import { useQuestions } from 'hooks/useQuestions'
import { timeAgo } from './RecentDiscordConvos'
import { PUBLISHED_POCKET_GUIDE_VOLUMES } from '../../../constants/pocketGuides'
// Debate of the month lives in contents/learn/forum-picks.json, so a swap is a content change.
import forumPicks from '../../../../contents/learn/forum-picks.json'
import {
    GuideProgress,
    useIsHydrated,
    VolumeWithForumTag,
    volumesWithForumTags,
    WithGuideProgress,
} from './YourLearning'
import { replyPopulate } from './forum/queries'
import {
    ActiveThread,
    activeThreads,
    answerOfTheMonth,
    ForumPost,
    humanReplies,
    isAnswerOf,
    MAX_THREAD_PAGES,
    quotedReplyOf,
    quoteOf,
    rankedWeekReplies,
    Replier,
    repliesSince,
    ReplyOnThread,
    threadUrl,
    THREADS_PER_PAGE,
    topRepliers,
    trendingForYou,
    TrendingThread,
    uniqueRepliers,
    WEEK_DAYS,
    WINDOW_DAYS,
} from './forum/rules'

const FACE_LIMIT = 8
const ACTIVE_THREAD_LIMIT = 3
// Labels on masking tape, with text in a brand color. The debate is red team against blue team
// (coral and blue), with yellow under the question.
const DEBATE_SIDE_TAPES = [
    { ink: 'text-brand-coral', tilt: '-rotate-2' },
    { ink: 'text-brand-blue', tilt: 'rotate-1' },
]
const TRENDING_VOICE_LIMIT = 3
const TAPES = [
    { ink: 'text-brand-yellow-darker', tilt: '-rotate-2' },
    { ink: 'text-brand-teal-darker', tilt: 'rotate-1' },
    { ink: 'text-brand-coral-darker', tilt: '-rotate-1' },
    { ink: 'text-brand-purple-darker', tilt: 'rotate-2' },
]
type TapeInk = (typeof TAPES)[number]

function firstName(replier: Replier): string {
    return replier.attributes.firstName || 'Anonymous'
}

function hasPhoto(replier: Replier): boolean {
    return !!replier.attributes.gravatarURL || !!replier.attributes.avatar?.data
}

function startedGuideTags(guides: GuideProgress[]): VolumeWithForumTag[] {
    return volumesWithForumTags(
        guides.filter(({ readChapterCount }) => readChapterCount > 0).map(({ volume }) => volume)
    )
}

/** Whether a thread has a guide's questions tag, for Trending for you. */
function hasGuideTag(post: ForumPost, forumTag: string): boolean {
    return hasQuestionsTag(post.attributes.forumTags?.data as Parameters<typeof hasQuestionsTag>[0], forumTag)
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

function ThreadRow({ thread, isLead }: { thread: ActiveThread; isLead: boolean }): JSX.Element {
    const replyCount = thread.replies.length
    const quotedReply = quotedReplyOf(thread)
    return (
        <li className="border-t border-primary">
            <Link
                to={threadUrl(thread.post)}
                className="grid gap-x-6 gap-y-3 px-6 py-4 !text-primary !no-underline hover:bg-accent @2xl:grid-cols-[1fr_12rem]"
            >
                <span className="min-w-0">
                    <span className={`block font-bold leading-snug ${isLead ? 'text-xl' : 'truncate text-[15px]'}`}>
                        {thread.post.attributes.subject}
                    </span>
                    <span
                        className={`mt-2 text-[15px] leading-snug text-secondary ${isLead ? 'block' : 'line-clamp-2'}`}
                    >
                        <strong className="text-primary">{firstName(quotedReply.replier)}:</strong> &ldquo;
                        {quoteOf(quotedReply.body)}&rdquo;
                    </span>
                </span>
                <span className="flex flex-col gap-2 @2xl:items-end">
                    <span className="flex items-center gap-2">
                        <FaceStack builders={uniqueRepliers(thread.replies)} />
                        <span className="text-sm tabular-nums">
                            <strong>{replyCount}</strong> {replyCount === 1 ? 'reply' : 'replies'}
                        </span>
                    </span>
                    <span className="text-xs text-secondary">Last reply {timeAgo(thread.replies[0].createdAt)}</span>
                </span>
            </Link>
        </li>
    )
}

function WeekPlaceholder(): JSX.Element {
    return (
        <div aria-hidden>
            <div className="flex min-h-14 items-center px-6 py-3">
                <span className="h-6 w-80 rounded-sm bg-accent" />
            </div>
            {Array.from({ length: ACTIVE_THREAD_LIMIT }, (_, position) => (
                <div
                    key={position}
                    className="grid gap-x-6 gap-y-3 border-t border-primary px-6 py-4 @2xl:grid-cols-[1fr_12rem]"
                >
                    <span className="min-w-0">
                        <span className={`block w-2/3 rounded-sm bg-accent ${position === 0 ? 'h-7' : 'h-5'}`} />
                        <span
                            className={`mt-2 block text-[15px] leading-snug ${
                                position === 0 ? 'min-h-[4lh]' : 'min-h-[2lh]'
                            }`}
                        />
                    </span>
                    <span className="flex flex-col gap-2 @2xl:items-end">
                        <span className="h-6 w-28 rounded-sm bg-accent" />
                        <span className="h-4 w-24 rounded-sm bg-accent" />
                    </span>
                </div>
            ))}
        </div>
    )
}

function ThisWeek({ weekReplies }: { weekReplies: ReplyOnThread[] }): JSX.Element {
    const rankedReplies = rankedWeekReplies(weekReplies)
    if (rankedReplies.length === 0) {
        return <p className="m-0 px-6 py-8 text-center text-secondary">No replies this week yet. Be the first.</p>
    }
    const threads = activeThreads(rankedReplies)
    const builders = uniqueRepliers(rankedReplies)
    return (
        <>
            <div className="flex min-h-14 flex-wrap items-center gap-x-4 gap-y-2 px-6 py-3 text-sm">
                <span className="text-xs font-bold uppercase tracking-widest text-secondary">This week</span>
                <span className="hidden h-6 items-center @2xl:flex">
                    <FaceStack builders={builders} />
                </span>
                <span>
                    <strong>
                        {builders.length} {builders.length === 1 ? 'builder' : 'builders'}
                    </strong>{' '}
                    wrote{' '}
                    <strong>
                        {rankedReplies.length} {rankedReplies.length === 1 ? 'reply' : 'replies'}
                    </strong>{' '}
                    across{' '}
                    <strong>
                        {threads.length} {threads.length === 1 ? 'thread' : 'threads'}
                    </strong>
                    . The busiest:
                </span>
            </div>
            <ol className="m-0 list-none p-0">
                {threads.slice(0, ACTIVE_THREAD_LIMIT).map((thread, position) => (
                    <ThreadRow key={thread.post.id} thread={thread} isLead={position === 0} />
                ))}
            </ol>
        </>
    )
}

function TrendingCard({ thread, tape }: { thread: TrendingThread; tape: TapeInk }): JSX.Element {
    const voices = uniqueRepliers(thread.replies).slice(0, TRENDING_VOICE_LIMIT)
    const [latestReply] = thread.replies
    return (
        <li className="grid">
            <Link
                to={threadUrl(thread.post)}
                className="relative flex h-full flex-col rounded-md border border-primary bg-primary p-4 pt-6 !text-primary !no-underline hover:border-secondary"
            >
                {/* Taped over the card's top edge. */}
                <Tape className={`!absolute -top-3.5 left-3 max-w-[calc(100%-1.5rem)] ${tape.ink} ${tape.tilt}`}>
                    {thread.reason}
                </Tape>
                <span className="line-clamp-2 min-h-[2lh] text-[15px] font-bold leading-snug">
                    {thread.post.attributes.subject}
                </span>
                <span className="mt-1 line-clamp-2 min-h-[2lh] text-sm leading-snug text-secondary">
                    {quoteOf(thread.post.attributes.body ?? '')}
                </span>
                <span className="mt-auto flex h-10 items-end gap-2 text-xs">
                    <span className="flex shrink-0 -space-x-1.5">
                        {voices.map((voice) => (
                            <Avatar key={voice.id} replier={voice} />
                        ))}
                    </span>
                    {latestReply && (
                        <span className="min-w-0 truncate pb-0.5 text-secondary">
                            <strong className="text-primary">{firstName(latestReply.replier)}</strong> replied{' '}
                            {timeAgo(latestReply.createdAt)}
                        </span>
                    )}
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
    hiddenPostIds,
    isLoaded,
}: {
    posts: ForumPost[]
    replies: ReplyOnThread[]
    guides: GuideProgress[]
    hiddenPostIds: Set<number>
    isLoaded: boolean
}): JSX.Element | null {
    const threads = trendingForYou(posts, replies, startedGuideTags(guides), hiddenPostIds, hasGuideTag)
    if (isLoaded && threads.length === 0) return null
    return (
        <section className="mt-12">
            <h2 className="m-0 text-xl font-bold">Trending for you</h2>
            <ul className={trendingGridClassName}>
                {!isLoaded &&
                    TAPES.map((tape) => (
                        <li
                            key={tape.ink}
                            aria-hidden
                            className="flex flex-col rounded-md border border-primary p-4 pt-6"
                        >
                            <span className="block min-h-[2lh] text-[15px] leading-snug" />
                            <span className="mt-1 block min-h-[2lh] text-sm leading-snug" />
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

type PickedReply = { replier?: Replier; quote: string }

function pickedReply(post: ForumPost | undefined, replyId: number, quote: string): PickedReply {
    const reply = post?.attributes.replies?.data?.find(({ id }) => id === replyId)
    return { replier: reply?.attributes.profile?.data as Replier | undefined, quote }
}

function Byline({ replier, size = 'size-6' }: { replier?: Replier; size?: string }): JSX.Element {
    return (
        <span className="flex h-7 items-center gap-2 text-sm font-semibold">
            {replier && (
                <>
                    <Avatar replier={replier} size={size} />
                    {firstName(replier)}
                </>
            )}
        </span>
    )
}

function DebateOfTheMonth({ post }: { post?: ForumPost }): JSX.Element {
    const { debate } = forumPicks
    const sides = debate.sides.map((side) => ({ ...side, ...pickedReply(post, side.replyId, side.quote) }))
    const threadPath = `/forum/p/${debate.permalink}`
    return (
        <section className="mb-12">
            <h2 className="m-0 text-xl font-bold">Debate of the month</h2>
            <div className="mt-4">
                {/* A hand-drawn underline, drawn when the page loads: on scroll, it can miss a question near the top of the window. */}
                <p className="m-0 px-5 pb-2 text-center text-xl font-bold leading-relaxed">
                    <RoughAnnotation type="underline" color="yellow" animateOnScroll={false} padding={[0, 0, 2, 0]}>
                        {debate.title}
                    </RoughAnnotation>
                </p>
                <div className="group/debate relative grid @2xl:grid-cols-2">
                    {sides.map(({ label, quote, replier }, position) => (
                        <Link
                            key={label}
                            to={threadPath}
                            className="group/side flex h-full flex-col gap-4 p-5 !text-primary !no-underline transition-opacity duration-200 ease-out group-hover/debate:opacity-60 hover:!opacity-100 motion-reduce:transition-none @2xl:px-10 @2xl:py-6"
                        >
                            <Tape
                                className={`self-start ${DEBATE_SIDE_TAPES[position].ink} ${DEBATE_SIDE_TAPES[position].tilt}`}
                            >
                                {label}
                            </Tape>
                            <span className="text-lg font-bold leading-snug">&ldquo;{quote}&rdquo;</span>
                            <span className="mt-auto flex items-center justify-between gap-3">
                                <Byline replier={replier} />
                                <IconArrowRight
                                    className="size-5 shrink-0 -translate-x-2 text-secondary opacity-0 transition duration-200 ease-out group-hover/side:translate-x-0 group-hover/side:opacity-100 group-focus-visible/side:translate-x-0 group-focus-visible/side:opacity-100 motion-reduce:transition-none"
                                    aria-hidden
                                />
                            </span>
                        </Link>
                    ))}
                    <span
                        aria-hidden="true"
                        className="pointer-events-none absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 text-base font-bold text-secondary @2xl:block"
                    >
                        vs.
                    </span>
                </div>
            </div>
        </section>
    )
}

function AnswerOfTheMonth({ answer }: { answer: ReplyOnThread }): JSX.Element {
    const { replier, post } = answer
    const askerName = post.attributes.profile?.data?.attributes?.firstName
    return (
        <Link
            to={threadUrl(post)}
            className="relative flex h-full flex-col p-5 !text-primary !no-underline hover:bg-accent"
        >
            <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-secondary">
                <span className="flex size-5 items-center justify-center rounded-sm border border-primary bg-brand-yellow/10 text-xs text-brand-yellow-darker dark:bg-brand-yellow/20">
                    1
                </span>
                {firstName(replier)}&rsquo;s answer of the month
            </span>
            {isAnswerOf(answer) && (
                <span className="absolute right-4 top-4 rotate-[8deg] rounded-sm border-[3px] border-green px-2 py-0.5 text-sm font-bold uppercase tracking-widest text-green">
                    Solved
                </span>
            )}
            <span className="mt-4 line-clamp-2 min-h-[2lh] pr-24 text-xs text-secondary">
                {askerName ? `${askerName} asked: ` : 'Asked: '}
                <strong className="text-primary">{post.attributes.subject}</strong>
            </span>
            <span className="mt-3 block leading-snug">&ldquo;{quoteOf(answer.body)}&rdquo;</span>
        </Link>
    )
}

const PODIUM_STEPS = [
    { place: 2, height: 'h-16', color: 'bg-brand-teal/10 dark:bg-brand-teal/20 text-brand-teal-darker' },
    { place: 1, height: 'h-24', color: 'bg-brand-yellow/10 dark:bg-brand-yellow/20 text-brand-yellow-darker' },
    { place: 3, height: 'h-12', color: 'bg-brand-coral/10 dark:bg-brand-coral/20 text-brand-coral-darker' },
]

function TopRepliers({ replies, isLoaded }: { replies: ReplyOnThread[]; isLoaded: boolean }): JSX.Element | null {
    const ranked = topRepliers(replies)
    if (isLoaded && ranked.length === 0) return null
    const [leader] = ranked
    return (
        <section className="mt-12">
            <h2 className="m-0 text-xl font-bold">Top repliers this month</h2>
            <div className="mt-4 grid overflow-hidden rounded-md border border-primary bg-primary @3xl:grid-cols-[2fr_3fr]">
                <div className="flex flex-col justify-end px-5 pt-5">
                    <ol className="m-0 grid list-none grid-cols-3 items-end gap-2 p-0">
                        {PODIUM_STEPS.map(({ place, height, color }) => {
                            const standing = isLoaded ? ranked[place - 1] : undefined
                            return (
                                <li key={place} className="flex flex-col items-center gap-1.5 text-center">
                                    {standing ? (
                                        <Link
                                            to={`/community/profiles/${standing.replier.id}`}
                                            className="flex flex-col items-center gap-1.5 !text-primary !no-underline"
                                        >
                                            <Avatar replier={standing.replier} size="size-12" />
                                            <span className="text-sm font-bold leading-tight">
                                                {firstName(standing.replier)}
                                            </span>
                                            <span className="text-xs tabular-nums text-secondary">
                                                {standing.replies.length} replies
                                            </span>
                                        </Link>
                                    ) : (
                                        <span aria-hidden className="flex flex-col items-center gap-1.5">
                                            <span className="size-12 rounded-full bg-accent" />
                                            <span className="h-[1lh] text-sm" />
                                            <span className="h-[1lh] text-xs" />
                                        </span>
                                    )}
                                    <span
                                        className={`mt-1 flex w-full items-start justify-center rounded-t-sm border border-b-0 border-primary pt-2 text-2xl font-bold ${height} ${color}`}
                                    >
                                        {place}
                                    </span>
                                </li>
                            )
                        })}
                    </ol>
                </div>
                <div className="border-t border-primary @3xl:border-l @3xl:border-t-0">
                    {leader && <AnswerOfTheMonth answer={answerOfTheMonth(leader.replies)} />}
                    {!isLoaded && <div aria-hidden className="h-40" />}
                </div>
            </div>
        </section>
    )
}

function Briefing({
    weekReplies,
    isLoaded,
    hasFailed,
}: {
    weekReplies: ReplyOnThread[]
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
    return (
        <div className="overflow-hidden rounded-md border border-primary bg-primary">
            {isLoaded ? <ThisWeek weekReplies={weekReplies} /> : <WeekPlaceholder />}
        </div>
    )
}

export default function LearnForum(): JSX.Element {
    const activeSince = dayjs().subtract(WINDOW_DAYS, 'day').startOf('day').toISOString()
    const { questions, isFirstLoad, hasFailed } = useQuestions({
        limit: THREADS_PER_PAGE,
        initialPages: MAX_THREAD_PAGES,
        sort: ['activeAt:desc', 'id:desc'],
        fields: feedFields,
        populate: {
            ...feedPopulate,
            forumTags: questionsTagPopulate,
            resolvedBy: { fields: ['id'] },
            replies: replyPopulate,
        },
        filters: { activeAt: { $gte: activeSince } },
    })
    // SWR retries a failed request with isLoading true again, so the first settle decides the state.
    const [hasSettled, setHasSettled] = useState(false)
    if (!isFirstLoad && !hasFailed && !hasSettled) setHasSettled(true)

    const { questions: debateThreads } = useQuestions({
        limit: 1,
        fields: ['subject', 'permalink', 'resolved'],
        populate: { profile: { fields: ['firstName'] }, replies: replyPopulate },
        filters: { permalink: { $eq: forumPicks.debate.permalink } },
    })
    // The build's month in UTC, not the visitor's clock or time zone, so the server HTML and hydration agree.
    const { site } = useStaticQuery<{ site: { buildTime: string } }>(graphql`
        query LearnForumBuildTime {
            site {
                buildTime
            }
        }
    `)
    const isDebateCurrent = forumPicks.month === site.buildTime.slice(0, 7)
    const isHydrated = useIsHydrated()
    const replies = humanReplies(questions.data, AI_PROFILE_ID)
    const weekReplies = repliesSince(replies, dayjs().subtract(WEEK_DAYS, 'day').toISOString())
    const shownThreadIds = new Set(
        activeThreads(rankedWeekReplies(weekReplies))
            .slice(0, ACTIVE_THREAD_LIMIT)
            .map(({ post }) => post.id)
    )
    const hasLoadFailed = hasFailed && !hasSettled

    return (
        <section className="leading-normal">
            {isDebateCurrent && <DebateOfTheMonth post={debateThreads.data[0]} />}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="m-0 text-xl font-bold leading-7">Live on the forum</h2>
                <div className="flex items-center gap-3">
                    <Link to="/forum" className="text-sm font-semibold text-primary hover:underline">
                        Open the forum &rarr;
                    </Link>
                    <OSButton variant="primary" size="md" icon={<IconPlus />} asLink to="/forum/new">
                        Start a thread
                    </OSButton>
                </div>
            </div>
            <div className="mt-4">
                <Briefing weekReplies={weekReplies} isLoaded={hasSettled} hasFailed={hasLoadFailed} />
            </div>
            {!hasLoadFailed && <TopRepliers replies={repliesSince(replies, activeSince)} isLoaded={hasSettled} />}
            {isHydrated && !hasLoadFailed && (
                <WithGuideProgress volumes={PUBLISHED_POCKET_GUIDE_VOLUMES}>
                    {(guides) => (
                        <TrendingForYou
                            posts={questions.data}
                            replies={replies}
                            guides={guides}
                            hiddenPostIds={shownThreadIds}
                            isLoaded={hasSettled}
                        />
                    )}
                </WithGuideProgress>
            )}
        </section>
    )
}
