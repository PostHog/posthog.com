import React, { useState } from 'react'
import dayjs from 'dayjs'
import { feedFields, feedPopulate } from 'components/Forum/hooks'
import PostRow from 'components/Forum/PostRow'
import Link from 'components/Link'
import { useQuestions } from 'hooks/useQuestions'
import { QuestionData, StrapiRecord } from 'lib/strapi'
import { notArchivedOrResolved } from './YourLearning'

const SHOWN_CONVERSATION_LIMIT = 5
// Fewest replies sort first, so the threads the community reply check keeps come early. 15 matched on 2026-12-03.
const CANDIDATE_LIMIT = 20
const MAX_AGE_DAYS = 30
const MAX_REPLIES = 3
const EXCLUDED_TOPIC_SLUGS = ['introductions', 'shipping-and-learning']
const SECTION_HEADINGS = [
    'Pull up a chair',
    "Let's yap",
    'Give your two cents',
    'Join the discussion',
    'Keep the conversation going',
    'Come hang out',
]

export const staffMarkerPopulate = { fields: ['startDate'], populate: { teams: { fields: ['id'] } } }
const startedByCommunityMember = { profile: { teams: { id: { $null: true } }, startDate: { $null: true } } }

// lib/strapi types teams as an array and leaves out startDate, but the API returns teams as { data: [...] }.
export type StaffMarkers = { teams?: { data?: unknown[] }; startDate?: string | null }

export function isStaff(profileAttributes: StaffMarkers): boolean {
    return (profileAttributes.teams?.data?.length ?? 0) > 0 || !!profileAttributes.startDate
}

function hasCommunityReply(post: StrapiRecord<QuestionData>): boolean {
    const authorId = post.attributes.profile?.data?.id
    return (post.attributes.replies?.data ?? []).some(({ attributes }) => {
        const replier = attributes.profile?.data
        return !!replier && replier.id !== authorId && !isStaff(replier.attributes as StaffMarkers)
    })
}

function pickSectionHeading(): string {
    return SECTION_HEADINGS[Math.floor(Math.random() * SECTION_HEADINGS.length)]
}

// Same boxes as a PostRow with a one-line title (the list truncates titles), so the rows do not move when the threads arrive.
export function ConversationRowPlaceholder(): JSX.Element {
    return (
        <li aria-hidden="true" className="border-b border-primary px-4 py-3 @xl:px-5">
            <span className="flex h-[24.5px] items-center">
                <span className="h-3 w-2/3 rounded-sm bg-accent" />
            </span>
            <span className="mt-0.5 flex h-5 items-center">
                <span className="h-2.5 w-11/12 rounded-sm bg-accent" />
            </span>
            <span className="mt-1.5 flex h-5 items-center gap-1.5">
                <span className="size-4 rounded-full bg-accent" />
                <span className="h-2.5 w-40 rounded-sm bg-accent" />
            </span>
        </li>
    )
}

export default function OpenConversations(): JSX.Element {
    const [sectionHeading] = useState(pickSectionHeading)
    const createdSince = dayjs().subtract(MAX_AGE_DAYS, 'day').startOf('day').toISOString()
    const { questions, isFirstLoad } = useQuestions({
        limit: CANDIDATE_LIMIT,
        sort: ['numReplies:asc', 'createdAt:desc'],
        fields: feedFields,
        populate: { ...feedPopulate, replies: { fields: ['id'], populate: { profile: staffMarkerPopulate } } },
        filters: {
            $and: [
                ...notArchivedOrResolved,
                { $or: [{ locked: { $null: true } }, { locked: { $eq: false } }] },
                { forumTopic: { id: { $notNull: true }, slug: { $notIn: EXCLUDED_TOPIC_SLUGS } } },
                { createdAt: { $gte: createdSince } },
                { numReplies: { $lte: MAX_REPLIES } },
                startedByCommunityMember,
            ],
        },
    })
    // SWR retries a failed request with isLoading true again, so the first settle decides the state.
    const [hasSettled, setHasSettled] = useState(false)
    if (!isFirstLoad && !hasSettled) setHasSettled(true)
    const conversations = questions.data.filter((post) => !hasCommunityReply(post)).slice(0, SHOWN_CONVERSATION_LIMIT)
    const hasNoConversations = conversations.length === 0
    const isUnavailable = hasSettled && hasNoConversations

    return (
        <section className="mt-12">
            <div className="flex items-baseline justify-between gap-4">
                <h2 className="m-0 text-xl font-bold">{sectionHeading}</h2>
                <Link
                    to="/forum"
                    className="shrink-0 whitespace-nowrap text-sm font-semibold text-primary hover:underline"
                >
                    Forum &rarr;
                </Link>
            </div>
            <div className="relative mt-4">
                <ul
                    className={`m-0 list-none overflow-hidden rounded-md border border-primary bg-primary p-0 leading-normal [&>li:last-child]:border-b-0 [&_a.group]:truncate ${
                        isUnavailable ? '[&>li]:invisible' : ''
                    }`}
                >
                    {hasNoConversations &&
                        Array.from({ length: SHOWN_CONVERSATION_LIMIT }, (_, position) => (
                            <ConversationRowPlaceholder key={position} />
                        ))}
                    {conversations.map((post) => (
                        <PostRow key={post.id} post={post} showTopic showPin={false} />
                    ))}
                </ul>
                {isUnavailable && (
                    <p className="absolute inset-0 m-0 flex items-center justify-center p-6 text-center text-secondary">
                        No open conversations to show right now.
                    </p>
                )}
            </div>
        </section>
    )
}
