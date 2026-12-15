import React, { useState } from 'react'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import qs from 'qs'
import removeMarkdown from 'remove-markdown'
import useSWR from 'swr'
import { IconMessage, IconPerson, IconQuestion } from '@posthog/icons'
import Link from 'components/Link'
import { YourGuides } from './YourLearning'

dayjs.extend(relativeTime)

// Activity on your own profile in the Learn view. Every number here is a public forum read, so it needs no sign-in,
// but the profile page only shows it on your own profile. Your learning is private: only you have your progress.

const API = `${process.env.GATSBY_SQUEAK_API_HOST}/api`
const RECENT_PAGE_SIZE = 3
const QUOTE_LENGTH = 140
// Replies have no upvote count, so the tile reads every reply to add them up: one request per 100 replies. It stops
// after 10 requests and shows the total as a floor, such as "1,200+".
const UPVOTE_PAGE_SIZE = 100
const MAX_UPVOTE_PAGES = 10

type StrapiPage<Attributes> = {
    data: { id: number; attributes: Attributes }[]
    meta: { pagination: { total: number; pageCount: number } }
}

type QuestionFields = { subject: string; permalink: string; createdAt: string; numReplies: number; resolved: boolean }
type ReplyFields = {
    body: string
    createdAt: string
    question?: {
        data: {
            attributes: { subject: string; permalink: string; resolvedBy?: { data: { id: number } | null } }
        } | null
    }
    upvoteProfiles?: { data: unknown[] }
}

type Stats = { replies: number; solutions: number; upvotes: number; upvotesAreFloor: boolean; questions: number }

type RecentItem =
    | {
          kind: 'question'
          id: number
          createdAt: string
          subject: string
          url: string
          numReplies: number
          resolved: boolean
      }
    | { kind: 'reply'; id: number; createdAt: string; subject: string; url: string; quote: string; isSolution: boolean }

// Leaves out archived threads, the same as the profile's Discussions tab
const notArchived = { $or: [{ archived: { $null: true } }, { archived: { $eq: false } }] }
const byProfile = (profileId: number) => ({ profile: { id: { $eq: profileId } } })
const repliesOnLiveThreads = (profileId: number) => ({ $and: [byProfile(profileId), { question: notArchived }] })
const countOnly = { fields: ['id'], pagination: { pageSize: 1 } }
const postUrl = (permalink: string): string => `/forum/p/${permalink}`

async function read<Attributes>(path: string, params: Record<string, unknown>): Promise<StrapiPage<Attributes>> {
    const response = await fetch(`${API}/${path}?${qs.stringify(params, { encodeValuesOnly: true })}`)
    if (!response.ok) throw new Error(`${path} returned ${response.status}`)
    return response.json()
}

async function readUpvotes(profileId: number): Promise<{ upvotes: number; areFloor: boolean }> {
    const page = (number: number) =>
        read<ReplyFields>('replies', {
            filters: repliesOnLiveThreads(profileId),
            fields: ['id'],
            populate: { upvoteProfiles: { fields: ['id'] } },
            pagination: { page: number, pageSize: UPVOTE_PAGE_SIZE },
        })
    const first = await page(1)
    const pageCount = first.meta.pagination.pageCount
    const laterPages = await Promise.all(
        Array.from({ length: Math.max(0, Math.min(pageCount, MAX_UPVOTE_PAGES) - 1) }, (_, index) => page(index + 2))
    )
    const upvotes = [first, ...laterPages]
        .flatMap(({ data }) => data)
        .reduce((sum, reply) => sum + (reply.attributes.upvoteProfiles?.data?.length ?? 0), 0)
    return { upvotes, areFloor: pageCount > MAX_UPVOTE_PAGES }
}

async function readStats(profileId: number): Promise<Stats> {
    const [replies, questions, solutions, { upvotes, areFloor }] = await Promise.all([
        read('replies', { ...countOnly, filters: repliesOnLiveThreads(profileId) }),
        read('questions', { ...countOnly, filters: { $and: [byProfile(profileId), notArchived] } }),
        // A solution is a reply that a thread names as its resolvedBy
        read('questions', { ...countOnly, filters: { $and: [{ resolvedBy: byProfile(profileId) }, notArchived] } }),
        readUpvotes(profileId),
    ])
    return {
        replies: replies.meta.pagination.total,
        questions: questions.meta.pagination.total,
        solutions: solutions.meta.pagination.total,
        upvotes,
        upvotesAreFloor: areFloor,
    }
}

function quoteOf(body: string): string {
    const plainText = removeMarkdown(body, { useImgAltText: false }).replace(/\s+/g, ' ').trim()
    if (plainText.length <= QUOTE_LENGTH) return plainText
    return `${plainText.slice(0, QUOTE_LENGTH).replace(/\s+\S*$/, '')}…`
}

// The newest questions and replies, merged. It reads `limit` of each, so the merged list is right up to `limit` items.
async function readRecent(profileId: number, limit: number): Promise<{ items: RecentItem[]; hasMore: boolean }> {
    const [questions, replies] = await Promise.all([
        read<QuestionFields>('questions', {
            filters: { $and: [byProfile(profileId), notArchived] },
            sort: ['createdAt:desc'],
            fields: ['subject', 'permalink', 'createdAt', 'numReplies', 'resolved'],
            pagination: { pageSize: limit },
        }),
        read<ReplyFields>('replies', {
            // A few old replies have no createdAt, and a newest-first sort puts them first, so leave them out
            filters: { $and: [repliesOnLiveThreads(profileId), { createdAt: { $notNull: true } }] },
            sort: ['createdAt:desc'],
            fields: ['body', 'createdAt'],
            populate: { question: { fields: ['subject', 'permalink'], populate: { resolvedBy: { fields: ['id'] } } } },
            pagination: { pageSize: limit },
        }),
    ])
    const questionItems: RecentItem[] = questions.data.map(({ id, attributes }) => ({
        kind: 'question',
        id,
        createdAt: attributes.createdAt,
        subject: attributes.subject,
        url: postUrl(attributes.permalink),
        numReplies: attributes.numReplies ?? 0,
        resolved: !!attributes.resolved,
    }))
    const replyItems: RecentItem[] = replies.data.flatMap(({ id, attributes }) => {
        const thread = attributes.question?.data?.attributes
        if (!thread) return []
        return [
            {
                kind: 'reply' as const,
                id,
                createdAt: attributes.createdAt,
                subject: thread.subject,
                url: postUrl(thread.permalink),
                quote: quoteOf(attributes.body ?? ''),
                // Strapi keeps which reply solved a thread, but not when, so a solution is a label on the reply
                isSolution: thread.resolvedBy?.data?.id === id,
            },
        ]
    })
    const items = [...questionItems, ...replyItems]
        .sort((first, second) => second.createdAt.localeCompare(first.createdAt))
        .slice(0, limit)
    return { items, hasMore: questions.meta.pagination.total + replies.meta.pagination.total > limit }
}

function Tile({ value, singular, plural }: { value?: string | number; singular: string; plural: string }): JSX.Element {
    const label = value === 1 ? singular : plural
    return (
        <div className="rounded-md border border-primary bg-primary px-3 py-2.5">
            <div className="text-2xl font-bold leading-tight tabular-nums">
                {value === undefined ? '–' : value.toLocaleString()}
            </div>
            <div className="text-xs text-secondary">{label}</div>
        </div>
    )
}

function Tiles({ profileId }: { profileId: number }): JSX.Element {
    const { data: stats } = useSWR(['profile-activity-stats', profileId], () => readStats(profileId), {
        revalidateOnFocus: false,
    })
    const upvotes = stats && (stats.upvotesAreFloor ? `${stats.upvotes.toLocaleString()}+` : stats.upvotes)
    return (
        <div className="mt-4 grid grid-cols-2 gap-2 @md:grid-cols-4">
            <Tile value={stats?.replies} singular="reply" plural="replies" />
            <Tile value={stats?.solutions} singular="solution" plural="solutions" />
            <Tile value={upvotes} singular="upvote" plural="upvotes" />
            <Tile value={stats?.questions} singular="question" plural="questions" />
        </div>
    )
}

function RecentRow({
    icon,
    tint,
    children,
    time,
}: {
    icon: React.ReactNode
    tint: string
    children: React.ReactNode
    time: string
}): JSX.Element {
    return (
        <li className="flex gap-3 border-t border-primary px-4 py-3 first:border-t-0">
            <span className={`flex size-7 shrink-0 items-center justify-center rounded-full ${tint}`}>{icon}</span>
            <div className="min-w-0 flex-1 text-sm">{children}</div>
            <time dateTime={time} className="shrink-0 text-xs text-muted">
                {dayjs(time).fromNow()}
            </time>
        </li>
    )
}

function RecentItemRow({ item }: { item: RecentItem }): JSX.Element {
    const thread = (
        <Link to={item.url} className="font-bold !text-primary hover:underline">
            {item.subject}
        </Link>
    )
    if (item.kind === 'question') {
        return (
            <RecentRow icon={<IconQuestion className="size-4" />} tint="bg-purple/10 text-purple" time={item.createdAt}>
                <p className="m-0">Asked {thread}</p>
                <p className="m-0 mt-0.5 text-secondary">
                    {item.numReplies} {item.numReplies === 1 ? 'reply' : 'replies'}
                    {item.resolved && ' · Solved'}
                </p>
            </RecentRow>
        )
    }
    return (
        <RecentRow icon={<IconMessage className="size-4" />} tint="bg-blue/10 text-blue" time={item.createdAt}>
            <p className="m-0">Replied to {thread}</p>
            {item.quote && <p className="m-0 mt-0.5 line-clamp-2 text-secondary">“{item.quote}”</p>}
            {item.isSolution && (
                <span className="mt-1.5 inline-block rounded-sm bg-green/15 px-1.5 py-0.5 text-xs font-semibold text-green">
                    Solution
                </span>
            )}
        </RecentRow>
    )
}

function RecentActivity({ profileId, joinedAt }: { profileId: number; joinedAt?: string }): JSX.Element {
    const [limit, setLimit] = useState(RECENT_PAGE_SIZE)
    const { data, error } = useSWR(['profile-activity-recent', profileId, limit], () => readRecent(profileId, limit), {
        revalidateOnFocus: false,
        keepPreviousData: true,
    })
    return (
        <div className="mt-4">
            <div className="overflow-hidden rounded-md border border-primary bg-primary">
                {!data && !error && <p className="m-0 px-4 py-3 text-sm text-secondary">Loading your activity…</p>}
                {error && !data && (
                    <p className="m-0 px-4 py-3 text-sm text-secondary">Your activity didn’t load. Try again later.</p>
                )}
                {data && (
                    <ul className="m-0 list-none p-0">
                        {data.items.map((item) => (
                            <RecentItemRow key={`${item.kind}-${item.id}`} item={item} />
                        ))}
                        {/* The join date ends the list, so it shows once there is nothing older to load */}
                        {!data.hasMore && joinedAt && (
                            <RecentRow
                                icon={<IconPerson className="size-4" />}
                                tint="bg-accent text-secondary"
                                time={joinedAt}
                            >
                                <p className="m-0">Joined the PostHog community</p>
                            </RecentRow>
                        )}
                    </ul>
                )}
                {data?.hasMore && (
                    <button
                        type="button"
                        onClick={() => setLimit((current) => current + RECENT_PAGE_SIZE)}
                        className="w-full border-t border-primary py-2.5 text-sm font-semibold text-secondary hover:text-primary"
                    >
                        Show more activity
                    </button>
                )}
            </div>
        </div>
    )
}

/**
 * The Activity section on your own profile in the Learn view (`/community/profiles/<id>?sidenav=learn`): your forum
 * counts, your newest questions and replies, and the pocket guides you started. The profile page renders it in place of
 * the Bio, Discussions, Posts, and Points tabs, only when the profile is yours.
 */
export default function ProfileActivity({
    profileId,
    joinedAt,
}: {
    profileId: number
    joinedAt?: string
}): JSX.Element {
    return (
        <section>
            <h2 className="m-0 text-lg font-bold">Activity</h2>
            <p className="m-0 mt-0.5 text-sm text-secondary">Your recent posts and learning progress</p>
            <Tiles profileId={profileId} />
            <RecentActivity profileId={profileId} joinedAt={joinedAt} />
            <YourGuides helpQuestions={false} />
        </section>
    )
}
