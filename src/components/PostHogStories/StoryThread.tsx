import React, { useEffect, useState } from 'react'
import dayjs from 'dayjs'
import Link from 'components/Link'
import { TeamMemberLink } from 'components/TeamMember'
import { Avatar } from 'components/UI/Avatar'
import { ButtonLink } from 'components/UI/Button'
import { Card } from 'components/UI/Card'
import { Collapsible } from 'components/UI/Collapsible'
import { CopyButton } from 'components/UI/CopyButton'
import { Note } from 'components/UI/Note'
import { RelativeTime, useNow } from 'components/UI/RelativeTime'
import usePostHog from 'hooks/usePostHog'
import { STALE_AFTER_MONTHS, STORIES_PATH } from '../../data/posthogStories'
import type { StoryWithProfile } from './usePostHogStories'

const stealTitles = { prompt: 'Steal this prompt', setup: 'Steal this setup' }

const Post = ({
    index,
    total,
    className = '',
    children,
}: {
    index: number
    total: number
    className?: string
    children: React.ReactNode
}): JSX.Element => (
    <div className="relative">
        <span
            aria-hidden
            className="absolute -left-[calc(1.25rem+5px)] top-[0.45rem] size-2 rounded-full border border-primary bg-accent"
        />
        <p className={`m-0 text-15 leading-normal text-primary ${className}`}>
            {children}
            <span className="ml-1.5 whitespace-nowrap text-xs font-normal text-muted">
                {index}/{total}
            </span>
        </p>
    </div>
)

export default function StoryThread({
    story,
    defaultOpen = false,
}: {
    story: StoryWithProfile
    defaultOpen?: boolean
}): JSX.Element {
    const posthog = usePostHog()
    const now = useNow()
    const [open, setOpen] = useState(defaultOpen)
    const { slug, date, name, profile, posts, steal } = story
    const [hook, ...replies] = posts
    const displayName = profile ? [profile.firstName, profile.lastName].filter(Boolean).join(' ') : name
    const isStale = now !== null && dayjs(now).diff(dayjs(date), 'month') >= STALE_AFTER_MONTHS
    const url = `https://posthog.com${STORIES_PATH}#${slug}`
    const tweet = `"${hook}" – ${displayName} on how they work with AI agents, via @posthog`

    useEffect(() => {
        if (defaultOpen) {
            setOpen(true)
        }
    }, [defaultOpen])

    return (
        <Card.Root className="gap-3">
            <div className="flex items-center gap-3">
                <Link
                    to={`/community/profiles/${story.squeakId}`}
                    state={{ newWindow: true }}
                    className="shrink-0"
                    aria-hidden
                    tabIndex={-1}
                >
                    <Avatar.Root size="lg">
                        {profile?.avatar && <Avatar.Image src={profile.avatar.formats.thumbnail.url} alt="" />}
                        <Avatar.Fallback>
                            {displayName
                                .split(' ')
                                .map((part) => part[0])
                                .join('')
                                .slice(0, 2)}
                        </Avatar.Fallback>
                    </Avatar.Root>
                </Link>
                <div className="min-w-0 flex-1">
                    <div className="text-15 leading-tight">
                        {profile ? (
                            <TeamMemberLink {...profile} squeakId={String(profile.squeakId)} />
                        ) : (
                            <strong>{name}</strong>
                        )}
                    </div>
                    {profile?.companyRole && (
                        <div className="truncate text-13 text-secondary">{profile.companyRole}</div>
                    )}
                </div>
                <RelativeTime
                    date={date}
                    tooltip={false}
                    title={dayjs(date).format('MMM D, YYYY')}
                    className="shrink-0 text-13 text-muted"
                />
            </div>

            {isStale && (
                <Note.Root color="warning" size="sm">
                    <Note.Icon />
                    <Note.Content>
                        <p>This story is more than {STALE_AFTER_MONTHS} months old. The tools have possibly changed.</p>
                    </Note.Content>
                </Note.Root>
            )}

            <div className="ml-5 flex flex-col gap-2 border-l border-primary pl-5">
                <Post index={1} total={posts.length} className="font-semibold">
                    {hook}
                </Post>
                <Collapsible.Root
                    open={open}
                    onOpenChange={(nextOpen) => {
                        setOpen(nextOpen)
                        if (nextOpen) {
                            posthog?.capture('story_thread_opened', { slug })
                        }
                    }}
                >
                    <Collapsible.Trigger>
                        {open ? 'Hide thread' : `Show thread (${replies.length} more)`}
                    </Collapsible.Trigger>
                    <Collapsible.Panel className="-ml-6 pl-6">
                        <div className="-ml-5 flex flex-col gap-3">
                            {replies.map((post, index) => (
                                <Post key={index} index={index + 2} total={posts.length}>
                                    {post}
                                </Post>
                            ))}
                            <div className="rounded-md border border-primary bg-accent">
                                <div className="flex items-center justify-between gap-2 border-b border-primary py-1 pl-3 pr-1">
                                    <div className="min-w-0 text-13 leading-tight">
                                        <strong>{stealTitles[steal.kind]}</strong>
                                        <span className="text-secondary"> · {steal.label}</span>
                                    </div>
                                    <CopyButton
                                        appearance="flat"
                                        text={steal.text}
                                        label={`Copy this ${steal.kind}`}
                                        onCopy={() => posthog?.capture('story_steal_copied', { slug })}
                                    />
                                </div>
                                <pre className="m-0 whitespace-pre-wrap break-words border-0 bg-transparent p-3 font-code text-13 leading-relaxed text-primary">
                                    {steal.text}
                                </pre>
                            </div>
                        </div>
                    </Collapsible.Panel>
                </Collapsible.Root>
            </div>

            <Card.Footer className="gap-1">
                <CopyButton
                    appearance="flat"
                    text={url}
                    label="Copy the link to this story"
                    onCopy={() => posthog?.capture('story_shared', { slug, method: 'link' })}
                />
                <ButtonLink
                    appearance="flat"
                    size="sm"
                    to={`https://x.com/intent/tweet?text=${encodeURIComponent(tweet)}&url=${encodeURIComponent(url)}`}
                    external
                    onClick={() => posthog?.capture('story_shared', { slug, method: 'x' })}
                >
                    Share on X
                </ButtonLink>
            </Card.Footer>
        </Card.Root>
    )
}
