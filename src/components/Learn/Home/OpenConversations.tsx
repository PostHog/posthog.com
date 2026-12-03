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

const staffMarkerPopulate = { fields: ['startDate'], populate: { teams: { fields: ['id'] } } }
const startedByCommunityMember = { profile: { teams: { id: { $null: true } }, startDate: { $null: true } } }

// lib/strapi types teams as an array and leaves out startDate, but the API returns teams as { data: [...] }.
type StaffMarkers = { teams?: { data?: unknown[] }; startDate?: string | null }

function isStaff(profileAttributes: StaffMarkers): boolean {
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

export default function OpenConversations(): JSX.Element | null {
    const [sectionHeading] = useState(pickSectionHeading)
    const createdSince = dayjs().subtract(MAX_AGE_DAYS, 'day').startOf('day').toISOString()
    const { questions } = useQuestions({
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
    const conversations = questions.data.filter((post) => !hasCommunityReply(post)).slice(0, SHOWN_CONVERSATION_LIMIT)

    if (conversations.length === 0) return null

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
            <ul className="m-0 mt-4 list-none overflow-hidden rounded-md border border-primary bg-primary p-0 leading-normal [&>li:last-child]:border-b-0">
                {conversations.map((post) => (
                    <PostRow key={post.id} post={post} showTopic showPin={false} />
                ))}
            </ul>
        </section>
    )
}
