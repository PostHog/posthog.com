import React, { useState } from 'react'
import Link from 'components/Link'
import { ProfileAvatar } from 'components/Forum/PostRow'
import { feedFields, feedPopulate } from 'components/Forum/hooks'
import { useQuestions } from 'hooks/useQuestions'
import { communityRepliesByReplier, humanReplies, quoteOf, replyPopulate, Replier, ReplyOnThread } from './LearnForum'

const THREADS_PER_PAGE = 100
const MAX_THREAD_PAGES = 10
const NAMED_HELPED_LIMIT = 2
const EXCLUDED_TOPIC_SLUG = 'introductions'
const POSTCARD_TILTS = ['-rotate-1', 'rotate-[0.75deg]', '-rotate-[0.5deg]', 'rotate-1']

// lib/strapi leaves resolvedBy out of QuestionData; the API returns it when populated.
type ResolverMarker = { resolvedBy?: { data?: { id: number } | null } }

type Thanks = { replier: Replier; helpedNames: string[]; quotedReply: ReplyOnThread; isAnswer: boolean }

function displayName(replier: Replier): string {
    return [replier.attributes.firstName, replier.attributes.lastName].filter(Boolean).join(' ') || 'Anonymous'
}

function isAnswerOf(reply: ReplyOnThread): boolean {
    return (reply.post.attributes as ResolverMarker).resolvedBy?.data?.id === reply.replyId
}

function thanksFor(replierReplies: ReplyOnThread[]): Thanks {
    const askerNames = replierReplies.map(
        ({ post }) => post.attributes.profile?.data?.attributes.firstName || 'a member'
    )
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

function isOutsideIntroductions({ post }: ReplyOnThread): boolean {
    return post.attributes.forumTopic?.data?.attributes.slug !== EXCLUDED_TOPIC_SLUG
}

function ThankYouPostcard({ thanks, position }: { thanks: Thanks; position: number }): JSX.Element {
    const { replier, helpedNames, quotedReply, isAnswer } = thanks
    return (
        <li
            className={`relative flex flex-col rounded-sm border border-primary bg-primary p-4 shadow-sm transition-transform hover:rotate-0 ${
                POSTCARD_TILTS[position % POSTCARD_TILTS.length]
            }`}
        >
            <span className="absolute right-3 top-3 rotate-3 rounded-sm border-2 border-dashed border-primary bg-accent p-1">
                <ProfileAvatar profile={replier} className="size-10" photoOnly />
            </span>
            <span className="block truncate pr-16 text-lg font-bold leading-tight">
                Thank you, {replier.attributes.firstName || 'friend'}
            </span>
            <span className="mt-1 block pr-16 text-sm text-secondary">
                for helping <span className="font-semibold text-primary">{helpedLine(helpedNames)}</span>
            </span>
            <blockquote className="m-0 mb-3 mt-4 border-l-2 border-primary pl-3 text-[15px] italic leading-snug">
                <span className="line-clamp-3">&ldquo;{quoteOf(quotedReply.body)}&rdquo;</span>
            </blockquote>
            <span className="mt-auto flex items-center justify-between gap-3 border-t border-dashed border-primary pt-2 text-xs text-secondary">
                <span className="min-w-0 truncate">
                    on{' '}
                    <Link
                        to={`/forum/p/${quotedReply.post.attributes.permalink}`}
                        className="font-semibold !text-primary after:absolute after:inset-0 hover:underline"
                    >
                        {quotedReply.post.attributes.subject || 'a thread'}
                    </Link>
                </span>
                {isAnswer && (
                    <span className="shrink-0 -rotate-3 rounded-sm border-2 border-green px-1.5 font-mono font-bold uppercase tracking-wider text-green">
                        Solved it
                    </span>
                )}
            </span>
        </li>
    )
}

export default function ThankYou(): JSX.Element | null {
    const now = new Date()
    const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))
    const monthStartIso = monthStart.toISOString()
    const { questions, isFirstLoad, hasFailed } = useQuestions({
        limit: THREADS_PER_PAGE,
        initialPages: MAX_THREAD_PAGES,
        sort: ['activeAt:desc', 'id:desc'],
        fields: feedFields,
        populate: {
            ...feedPopulate,
            resolvedBy: { fields: ['id'] },
            replies: { ...replyPopulate, filters: { createdAt: { $gte: monthStartIso } } },
        },
        filters: { activeAt: { $gte: monthStartIso } },
    })
    // SWR retries a failed request with isLoading true again, so the first settle decides the state.
    const [hasSettled, setHasSettled] = useState(false)
    if (!isFirstLoad && !hasFailed && !hasSettled) setHasSettled(true)
    const thanksList = communityRepliesByReplier(humanReplies(questions.data).filter(isOutsideIntroductions))
        .map(thanksFor)
        .sort((first, second) =>
            displayName(first.replier).localeCompare(displayName(second.replier), 'en', { sensitivity: 'accent' })
        )
    if (!hasSettled || thanksList.length === 0) return null
    return (
        <section className="mt-12">
            <h2 className="m-0 text-xl font-bold">Thank you</h2>
            <ul className="m-0 mt-5 grid list-none grid-cols-1 gap-6 p-0 @xl:grid-cols-2">
                {thanksList.map((thanks, position) => (
                    <ThankYouPostcard key={thanks.replier.id} thanks={thanks} position={position} />
                ))}
            </ul>
        </section>
    )
}
