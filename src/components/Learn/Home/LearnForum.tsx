import React, { useState } from 'react'
import dayjs from 'dayjs'
import removeMarkdown from 'remove-markdown'
import { IconPlus } from '@posthog/icons'
import { AI_PROFILE_ID, feedFields, feedPopulate } from 'components/Forum/hooks'
import { ProfileAvatar } from 'components/Forum/PostRow'
import Link from 'components/Link'
import OSButton from 'components/OSButton'
import { useQuestions } from 'hooks/useQuestions'
import { QuestionData, StrapiRecord } from 'lib/strapi'
import { isStaff, StaffMarkers, staffMarkerPopulate } from './OpenConversations'
import { timeAgo } from './RecentDiscordConvos'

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
    const repliesByPostId = new Map<number, ReplyOnThread[]>()
    recentReplies.forEach((reply) =>
        repliesByPostId.set(reply.post.id, [...(repliesByPostId.get(reply.post.id) ?? []), reply])
    )
    const [busiestReplies] = Array.from(repliesByPostId.values()).sort((first, second) => second.length - first.length)
    if (!busiestReplies) return undefined
    return {
        post: busiestReplies[0].post,
        replyCount: busiestReplies.length,
        latestReplies: busiestReplies.slice(0, HOT_REPLY_LIMIT),
    }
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
                    <div key={position} className="flex flex-col gap-3 rounded-md border border-transparent bg-accent p-4">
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

function Briefing({
    replies,
    isLoaded,
    hasFailed,
}: {
    replies: ReplyOnThread[]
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
    const lastDayThread = busiestThread(repliesSince(replies, dayjs().subtract(HOT_THREAD_HOURS, 'hour').toISOString()))
    const weekThread = busiestThread(weekReplies)
    const hotThread = lastDayThread ?? weekThread
    return (
        <div className="overflow-hidden rounded-md border border-primary bg-primary">
            <WeekStrip weekReplies={weekReplies} isLoaded={isLoaded} />
            {!isLoaded && <HotThreadPlaceholder />}
            {isLoaded && hotThread && (
                <HotThreadBlock hotThread={hotThread} windowLabel={lastDayThread ? 'in the last day' : 'this week'} />
            )}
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
        populate: { ...feedPopulate, replies: replyPopulate },
        filters: { activeAt: { $gte: activeSince } },
    })
    // SWR retries a failed request with isLoading true again, so the first settle decides the state.
    const [hasSettled, setHasSettled] = useState(false)
    if (!isFirstLoad && !hasFailed && !hasSettled) setHasSettled(true)

    const replies = humanReplies(questions.data)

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
                <Briefing replies={replies} isLoaded={hasSettled} hasFailed={hasFailed && !hasSettled} />
            </div>
        </section>
    )
}
