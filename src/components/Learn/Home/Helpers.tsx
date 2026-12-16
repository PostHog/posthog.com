import React, { useState } from 'react'
import Link from 'components/Link'
import { ProfileAvatar } from 'components/Forum/PostRow'
import { AI_PROFILE_ID, feedFields, feedPopulate } from 'components/Forum/hooks'
import { useQuestions } from 'hooks/useQuestions'
import { replyPopulate } from './forum/queries'
import {
    helpedLine,
    humanReplies,
    MAX_THREAD_PAGES,
    quoteOf,
    Thanks,
    thankYouList,
    threadUrl,
    THREADS_PER_PAGE,
    WINDOW_DAYS,
} from './forum/rules'

function ThankYouCard({ thanks }: { thanks: Thanks }): JSX.Element {
    const { replier, helpedNames, quotedReply, isAnswer } = thanks
    return (
        <li className="relative flex flex-col rounded-md border border-primary bg-primary p-4 hover:border-secondary">
            <Link
                to={threadUrl(quotedReply.post)}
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
    const thanksList = thankYouList(humanReplies(questions.data, AI_PROFILE_ID))
    if (!hasSettled || thanksList.length === 0) return null
    return (
        <section>
            <h2 className="m-0 text-xl font-bold">Cracked contributors</h2>
            <p className="mb-0 mt-1 text-secondary">Shoutout to these users for sharing advice with other builders</p>
            <ul className="m-0 mt-4 grid list-none grid-cols-1 gap-4 p-0 @2xl:grid-cols-2">
                {thanksList.map((thanks) => (
                    <ThankYouCard key={thanks.replier.id} thanks={thanks} />
                ))}
            </ul>
        </section>
    )
}
