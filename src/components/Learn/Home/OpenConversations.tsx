import { useState } from 'react'
import dayjs from 'dayjs'
import { feedFields, feedPopulate } from 'components/Forum/hooks'
import { useQuestions } from 'hooks/useQuestions'
import { QuestionData, StrapiRecord } from 'lib/strapi'
import { notArchivedOrResolved } from './YourLearning'

// Fewest replies sort first, so the threads the community reply check keeps come early. 15 matched on 2026-12-03.
const CANDIDATE_LIMIT = 20
const MAX_AGE_DAYS = 30
const MAX_REPLIES = 3
const EXCLUDED_TOPIC_SLUGS = ['introductions', 'shipping-and-learning']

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

/** Recent community threads that still have no community reply, for the Forum card on the Community page. */
export function useWaitingConversations(): { conversations: StrapiRecord<QuestionData>[]; hasSettled: boolean } {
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
    return { conversations: questions.data.filter((post) => !hasCommunityReply(post)), hasSettled }
}
