import React from 'react'
import removeMarkdown from 'remove-markdown'
import { IconClock } from '@posthog/icons'
import { ProfileAvatar } from 'components/Forum/PostRow'
import Link from 'components/Link'
import OSButton from 'components/OSButton'
import { QuestionData, StrapiRecord } from 'lib/strapi'

type ForumPost = StrapiRecord<QuestionData>

const HOUR_MS = 3_600_000
// FeverBee: a first reply after about 18 hours rarely turns the asker into a regular member.
const FRESH_WAIT_HOURS = 18

export const waitingGridClassName = 'm-0 mt-4 grid list-none grid-cols-1 gap-x-6 gap-y-5 p-0 @2xl:grid-cols-2'

function waitedFor(createdAt: string, nowMs: number): { label: string; isFresh: boolean } {
    const waitedHours = Math.max(0, Math.floor((nowMs - Date.parse(createdAt)) / HOUR_MS))
    if (waitedHours < 1) return { label: 'Asked just now', isFresh: true }
    if (waitedHours < 48) return { label: `Waiting ${waitedHours}h`, isFresh: waitedHours < FRESH_WAIT_HOURS }
    return { label: `Waiting ${Math.floor(waitedHours / 24)}d`, isFresh: false }
}

function threadSubjectLabel(post: ForumPost): string | null {
    return (
        post.attributes.forumTags?.data?.[0]?.attributes.label ??
        post.attributes.forumTopic?.data?.attributes.label ??
        null
    )
}

function replyStatus(replyCount: number): string {
    if (replyCount === 0) return 'No replies yet'
    return `${replyCount} ${replyCount === 1 ? 'reply' : 'replies'}, none from the community`
}

export function WaitingCard({ post, nowMs }: { post: ForumPost; nowMs: number }): JSX.Element {
    const threadUrl = `/forum/p/${post.attributes.permalink}`
    const author = post.attributes.profile?.data
    const subjectLabel = threadSubjectLabel(post)
    const { label: waitLabel, isFresh } = waitedFor(post.attributes.createdAt, nowMs)
    const excerpt = removeMarkdown(post.attributes.body || '').slice(0, 200)
    return (
        <li className="flex items-start gap-2.5">
            <span className="mt-6">
                <ProfileAvatar profile={author} className="size-8" />
            </span>
            <div className="min-w-0 flex-1">
                <div className="flex h-6 items-center justify-between gap-2 px-1 text-xs text-secondary">
                    <span className="truncate">
                        <span className="font-semibold text-primary">{author?.attributes.firstName ?? 'Someone'}</span>
                        {subjectLabel && ` · ${subjectLabel}`}
                    </span>
                    <span
                        className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 font-semibold ${
                            isFresh ? 'bg-green/15 text-green' : 'bg-accent text-secondary'
                        }`}
                    >
                        <IconClock className="size-3.5" />
                        {waitLabel}
                    </span>
                </div>
                <div className="group relative mt-1 rounded-xl rounded-tl-sm border border-primary bg-primary px-4 pb-3 pt-3 shadow-sm transition-colors hover:border-input">
                    <Link
                        to={threadUrl}
                        className="line-clamp-2 min-h-[2lh] font-semibold leading-snug !text-primary after:absolute after:inset-0 group-hover:underline"
                    >
                        {post.attributes.subject}
                    </Link>
                    <p className="m-0 mt-1 line-clamp-2 min-h-[2lh] text-sm leading-snug text-secondary">{excerpt}</p>
                    <div className="mt-3 flex items-center justify-between gap-3">
                        <span className="text-xs text-secondary">{replyStatus(post.attributes.numReplies ?? 0)}</span>
                        <OSButton asLink to={threadUrl} size="sm" variant="primary" className="relative z-10">
                            Reply
                        </OSButton>
                    </div>
                </div>
            </div>
        </li>
    )
}

export function WaitingCardPlaceholder(): JSX.Element {
    return (
        <li aria-hidden="true" className="flex items-start gap-2.5">
            <span className="mt-6 size-8 shrink-0 rounded-full bg-accent" />
            <div className="min-w-0 flex-1">
                <div className="flex h-6 items-center justify-between px-1">
                    <span className="h-2.5 w-24 rounded-sm bg-accent" />
                    <span className="h-4 w-20 rounded-full bg-accent" />
                </div>
                <div className="mt-1 rounded-xl rounded-tl-sm border border-primary bg-primary px-4 pb-3 pt-3">
                    <span className="block min-h-[2lh] leading-snug">
                        <span className="block h-3 w-3/4 rounded-sm bg-accent" />
                    </span>
                    <span className="mt-1 block min-h-[2lh] text-sm leading-snug">
                        <span className="block h-2.5 w-11/12 rounded-sm bg-accent" />
                    </span>
                    <span className="mt-3 flex h-7 items-center">
                        <span className="h-2.5 w-20 rounded-sm bg-accent" />
                    </span>
                </div>
            </div>
        </li>
    )
}
