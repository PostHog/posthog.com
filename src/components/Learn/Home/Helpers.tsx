import React, { useState } from 'react'
import Link from 'components/Link'
import { ProfileAvatar } from 'components/Forum/PostRow'
import { feedFields, feedPopulate } from 'components/Forum/hooks'
import { useQuestions } from 'hooks/useQuestions'
import {
    communityRepliesByReplier,
    humanReplies,
    isCommunityReply,
    quoteOf,
    replyPopulate,
    Replier,
    ReplyOnThread,
} from './LearnForum'

const THREADS_PER_PAGE = 100
const MAX_THREAD_PAGES = 10
const NAMED_HELPED_LIMIT = 2
const WINDOW_DAYS = 30
const THANKS_LIMIT = 4
const MIN_REPLY_LENGTH = 80
const EXCLUDED_TOPIC_SLUG = 'introductions'

// lib/strapi leaves resolvedBy out of QuestionData; the API returns it when populated.
type ResolverMarker = { resolvedBy?: { data?: { id: number } | null } }

type Thanks = { replier: Replier; helpedNames: string[]; quotedReply: ReplyOnThread; isAnswer: boolean }

function isAnswerOf(reply: ReplyOnThread): boolean {
    return (reply.post.attributes as ResolverMarker).resolvedBy?.data?.id === reply.replyId
}

function thanksFor(replierReplies: ReplyOnThread[]): Thanks {
    const namedAskers = replierReplies.map(({ post }) => post.attributes.profile?.data?.attributes.firstName ?? '')
    const askerNames = [...namedAskers.filter(Boolean), ...namedAskers.filter((name) => !name).map(() => 'a member')]
    const quotedReply = replierReplies.find(isAnswerOf) ?? replierReplies[0]
    return {
        replier: quotedReply.replier,
        helpedNames: Array.from(new Set(askerNames)),
        quotedReply,
        isAnswer: isAnswerOf(quotedReply),
    }
}

function helpedLine(helpedNames: string[]): string {
    if (helpedNames.length <= NAMED_HELPED_LIMIT) return helpedNames.join(' and ')
    return `${helpedNames.slice(0, NAMED_HELPED_LIMIT).join(', ')}, and ${helpedNames.length - NAMED_HELPED_LIMIT} more`
}

function isSubstantive({ body }: ReplyOnThread): boolean {
    return quoteOf(body).length >= MIN_REPLY_LENGTH
}

function isOutsideIntroductions({ post }: ReplyOnThread): boolean {
    return post.attributes.forumTopic?.data?.attributes.slug !== EXCLUDED_TOPIC_SLUG
}

function ThankYouCard({ thanks }: { thanks: Thanks }): JSX.Element {
    const { replier, helpedNames, quotedReply, isAnswer } = thanks
    return (
        <li className="relative flex flex-col rounded-md border border-primary bg-primary p-4 hover:border-secondary">
            <Link
                to={`/forum/p/${quotedReply.post.attributes.permalink}`}
                className="truncate text-[15px] font-bold leading-snug !text-primary !no-underline after:absolute after:inset-0"
            >
                Thank you, {replier.attributes.firstName || 'friend'}
            </Link>
            <p className="m-0 mt-1 line-clamp-3 min-h-[3lh] text-sm leading-snug text-secondary">
                &ldquo;{quoteOf(quotedReply.body)}&rdquo;
            </p>
            <span className="mt-3 flex h-6 items-center gap-2 text-xs">
                <ProfileAvatar profile={replier} className="size-6" photoOnly />
                <span className="min-w-0 flex-1 truncate text-secondary">
                    helped <strong className="text-primary">{helpedLine(helpedNames)}</strong> on{' '}
                    {quotedReply.post.attributes.subject || 'a thread'}
                </span>
                {isAnswer && (
                    <span className="shrink-0 rounded-full bg-green/15 px-2 py-0.5 font-semibold text-green">
                        Solved it
                    </span>
                )}
            </span>
        </li>
    )
}

export default function ThankYou(): JSX.Element | null {
    const now = new Date()
    const windowStartIso = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - WINDOW_DAYS)
    ).toISOString()
    const { questions, isFirstLoad, hasFailed } = useQuestions({
        limit: THREADS_PER_PAGE,
        initialPages: MAX_THREAD_PAGES,
        sort: ['activeAt:desc', 'id:desc'],
        fields: feedFields,
        populate: {
            ...feedPopulate,
            resolvedBy: { fields: ['id'] },
            replies: { ...replyPopulate, filters: { createdAt: { $gte: windowStartIso } } },
        },
        filters: { activeAt: { $gte: windowStartIso } },
    })
    // SWR retries a failed request with isLoading true again, so the first settle decides the state.
    const [hasSettled, setHasSettled] = useState(false)
    if (!isFirstLoad && !hasFailed && !hasSettled) setHasSettled(true)
    const eligibleReplies = humanReplies(questions.data).filter(isOutsideIntroductions).filter(isCommunityReply)
    const substantiveReplies = eligibleReplies.filter(isSubstantive)
    const thanksList = communityRepliesByReplier(substantiveReplies.length > 0 ? substantiveReplies : eligibleReplies)
        .map(thanksFor)
        .sort((first, second) => second.quotedReply.createdAt.localeCompare(first.quotedReply.createdAt))
        .slice(0, THANKS_LIMIT)
    if (!hasSettled || thanksList.length === 0) return null
    return (
        <section className="mt-12">
            <h2 className="m-0 text-xl font-bold">Thank you</h2>
            <ul className="m-0 mt-4 grid list-none grid-cols-1 gap-4 p-0 @2xl:grid-cols-2">
                {thanksList.map((thanks) => (
                    <ThankYouCard key={thanks.replier.id} thanks={thanks} />
                ))}
            </ul>
        </section>
    )
}
