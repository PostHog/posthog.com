import React, { useState } from 'react'
import dayjs from 'dayjs'
import { graphql, useStaticQuery } from 'gatsby'
import { HedgehogCodingGroup } from '@posthog/brand/hoggies'
import { Logo } from '@posthog/brand/logo'
import { IconArrowRight, IconCheck, IconPlus, IconTrending } from '@posthog/icons'
import { AI_PROFILE_ID, feedFields, feedPopulate } from 'components/Forum/hooks'
import { hasQuestionsTag, questionsTagPopulate } from 'components/Forum/questionTags'
import Link from 'components/Link'
import { ProfileCard } from 'components/Squeak/components/References'
import getAvatarURL from 'components/Squeak/util/getAvatar'
import { Avatar } from 'components/UI/Avatar'
import type { AvatarSize } from 'components/UI/Avatar'
import { Badge } from 'components/UI/Badge'
import { ButtonLink } from 'components/UI/Button'
import { Card } from 'components/UI/Card'
import { Chip } from 'components/UI/Chip'
import type { ColorName } from 'components/UI/colors'
import { Emphasis } from 'components/UI/Emphasis'
import { EmptyState } from 'components/UI/EmptyState'
import { Meter } from 'components/UI/Meter'
import { PreviewCard } from 'components/UI/PreviewCard'
import { RelativeTime } from 'components/UI/RelativeTime'
import { RoughAnnotation } from 'components/UI/RoughAnnotation'
import { Separator } from 'components/UI/Separator'
import { Skeleton } from 'components/UI/Skeleton'
import { useQuestions } from 'hooks/useQuestions'
import { PUBLISHED_POCKET_GUIDE_VOLUMES } from '../../../constants/pocketGuides'
// Debate of the month lives in contents/learn/forum-picks.json, so a swap is a content change.
import forumPicks from '../../../../contents/learn/forum-picks.json'
import {
    GuideProgress,
    useIsHydrated,
    VolumeWithForumTag,
    volumesWithForumTags,
    WithGuideProgress,
} from './YourLearning'
import { replyPopulate } from './forum/queries'
import {
    ActiveThread,
    activeThreads,
    answerOfTheMonth,
    ForumPost,
    humanReplies,
    isAnswerOf,
    MAX_THREAD_PAGES,
    quotedReplyOf,
    quoteOf,
    rankedWeekReplies,
    Replier,
    repliesSince,
    ReplyOnThread,
    threadUrl,
    THREADS_PER_PAGE,
    TopReplier,
    topRepliers,
    trendingForYou,
    TrendingThread,
    TRENDING_LIMIT,
    uniqueRepliers,
    WEEK_DAYS,
    WINDOW_DAYS,
} from './forum/rules'

const FORUM_PATH = '/forum'
const NEW_THREAD_PATH = '/forum/new'
const HERO_FACE_LIMIT = 7
const THREAD_FACE_LIMIT = 4
const ACTIVE_THREAD_LIMIT = 3
const SKELETON_REPLIER_ROWS = 3
const MEDAL_FILLS = ['!bg-gold', '!bg-light-7', '!bg-orange-dark']
const BUSY_PICK_REASON = 'Builders are talking'
const PERSON_COLORS: ColorName[] = ['blue', 'tangerine', 'green', 'purple', 'teal', 'coral']
const QUESTION_SIDES: { role: string; color: ColorName }[] = [
    { role: 'Point', color: 'coral' },
    { role: 'Counterpoint', color: 'blue' },
]

type AvatarProfile = Parameters<typeof getAvatarURL>[0]

const cardLinkTitle =
    '!text-primary !no-underline decoration-dotted underline-offset-4 after:absolute after:inset-0 after:content-[""] group-hover/card:!underline'
const pressableCard =
    'group/card relative transition-[filter,transform] duration-200 ease-out hover:brightness-[0.97] dark:hover:brightness-110 motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none'
const kicker = 'text-11 font-bold uppercase tracking-[0.14em]'
const hairline = 'border-[rgb(var(--text-primary)/0.12)]'

function firstName(replier: Replier): string {
    return replier.attributes.firstName || 'Anonymous'
}

function hasPhoto(replier: Replier): boolean {
    return !!replier.attributes.gravatarURL || !!replier.attributes.avatar?.data
}

function startedGuideTags(guides: GuideProgress[]): VolumeWithForumTag[] {
    return volumesWithForumTags(
        guides.filter(({ readChapterCount }) => readChapterCount > 0).map(({ volume }) => volume)
    )
}

/** Whether a thread has a guide's questions tag, for Trending for you. */
function hasGuideTag(post: ForumPost, forumTag: string): boolean {
    return hasQuestionsTag(post.attributes.forumTags?.data as Parameters<typeof hasQuestionsTag>[0], forumTag)
}

type PickedReply = { replier?: Replier; quote: string }

function pickedReply(post: ForumPost | undefined, replyId: number, quote: string): PickedReply {
    const reply = post?.attributes.replies?.data?.find(({ id }) => id === replyId)
    return { replier: reply?.attributes.profile?.data as Replier | undefined, quote }
}

function countOf(count: number, singular: string, plural: string): string {
    return `${count} ${count === 1 ? singular : plural}`
}

function personColor(replier: Replier): ColorName {
    return PERSON_COLORS[replier.id % PERSON_COLORS.length]
}

function profilePath(replier: Replier): string {
    return `/community/profiles/${replier.id}`
}

function avatarUrlOf(replier: Replier): string | undefined {
    return getAvatarURL(replier as AvatarProfile)
}

function photosFirst(repliers: Replier[]): Replier[] {
    return [...repliers].sort((first, second) => Number(hasPhoto(second)) - Number(hasPhoto(first)))
}

function ProfilePreview({
    replier,
    render,
    children,
}: {
    replier: Replier
    render: React.ReactElement
    children: React.ReactNode
}): JSX.Element {
    return (
        <PreviewCard.Root>
            <PreviewCard.Trigger appearance="none" render={render}>
                {children}
            </PreviewCard.Trigger>
            <PreviewCard.Popup className="w-72">
                <PreviewCard.Arrow />
                <ProfileCard profileId={replier.id} />
            </PreviewCard.Popup>
        </PreviewCard.Root>
    )
}

function Face({ replier, size, className }: { replier: Replier; size?: AvatarSize; className?: string }): JSX.Element {
    const name = firstName(replier)
    return (
        <ProfilePreview replier={replier} render={<span className="relative z-[1] inline-flex rounded-full" />}>
            <Link to={profilePath(replier)} className="inline-flex rounded-full" wrapperClassName="inline-flex">
                <Avatar.Root size={size} className={className}>
                    <Avatar.Image src={avatarUrlOf(replier)} alt={name} />
                    <Avatar.Fallback>{name.charAt(0)}</Avatar.Fallback>
                </Avatar.Root>
            </Link>
        </ProfilePreview>
    )
}

function Faces({ repliers, size, max }: { repliers: Replier[]; size: AvatarSize; max: number }): JSX.Element {
    return (
        <Avatar.Group size={size} max={max} aria-label={countOf(repliers.length, 'builder', 'builders')}>
            {photosFirst(repliers).map((replier) => (
                <Face key={replier.id} replier={replier} />
            ))}
        </Avatar.Group>
    )
}

function PersonChip({ replier }: { replier: Replier }): JSX.Element {
    return (
        <Chip
            size="inline"
            appearance="soft"
            color={personColor(replier)}
            image={avatarUrlOf(replier)}
            href={profilePath(replier)}
            preview={<ProfileCard profileId={replier.id} />}
            className="relative z-[1]"
        >
            {firstName(replier)}
        </Chip>
    )
}

function SectionHeading({ title }: { title: string }): JSX.Element {
    return <h2 className="m-0 mb-5 text-2xl font-bold leading-tight tracking-tight text-primary">{title}</h2>
}

const weekSummaryBox = 'flex min-h-24 flex-col items-start gap-2.5'

function WeekSummary({ weekReplies, isLoaded }: { weekReplies: ReplyOnThread[]; isLoaded: boolean }): JSX.Element {
    if (!isLoaded) {
        return (
            <div aria-hidden className={weekSummaryBox}>
                <Skeleton shape="rect" className="h-10 w-48 rounded-full" />
                <Skeleton lines={2} className="w-64 max-w-full text-sm leading-snug" />
            </div>
        )
    }
    const rankedReplies = rankedWeekReplies(weekReplies)
    if (rankedReplies.length === 0) {
        return (
            <p className={`m-0 text-sm text-secondary ${weekSummaryBox}`}>
                Quiet week so far. The first reply could be yours.
            </p>
        )
    }
    const builders = photosFirst(uniqueRepliers(rankedReplies))
    const threadCount = activeThreads(rankedReplies).length
    const [latestReply] = rankedReplies
    return (
        <div className={weekSummaryBox}>
            <Avatar.Group size="lg" max={HERO_FACE_LIMIT}>
                {builders.map((builder) => (
                    <Face key={builder.id} replier={builder} />
                ))}
            </Avatar.Group>
            <div className="text-sm leading-snug">
                <p className="m-0">
                    <strong>{countOf(builders.length, 'builder', 'builders')}</strong> wrote{' '}
                    <strong>{countOf(rankedReplies.length, 'reply', 'replies')}</strong> across{' '}
                    <strong>{countOf(threadCount, 'thread', 'threads')}</strong> this week.
                </p>
                <p className="m-0 mt-1 text-secondary">
                    Latest: <PersonChip replier={latestReply.replier} />{' '}
                    <RelativeTime date={latestReply.createdAt} tooltip={false} />
                </p>
            </div>
        </div>
    )
}

function ForumWordmark(): JSX.Element {
    const logoSize = 'h-10 w-[74px]'
    return (
        <div className="flex items-center gap-3.5">
            <Logo layout="logomark" className={`${logoSize} dark:hidden`} width="auto" title="PostHog" />
            <Logo
                layout="logomark"
                variant="mono"
                color="white"
                className={`hidden ${logoSize} dark:block`}
                width="auto"
                title="PostHog"
            />
            <h1 className="m-0 text-4xl font-bold leading-none tracking-tight">Forum</h1>
        </div>
    )
}

function Hero({
    weekReplies,
    isLoaded,
    hasFailed,
}: {
    weekReplies: ReplyOnThread[]
    isLoaded: boolean
    hasFailed: boolean
}): JSX.Element {
    return (
        <header className="grid items-start gap-x-10 gap-y-8 @3xl:grid-cols-[minmax(0,1fr)_auto]">
            <div>
                <ForumWordmark />
                <p className="m-0 mt-5 max-w-[48ch] text-pretty text-lg leading-snug text-secondary">
                    Come on in, the water&apos;s fine. Share your thoughts, hot takes, and questions; anything goes, so
                    long as it isn&apos;t pineapple on pizza.
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                    <ButtonLink variant="primary" size="lg" icon={<IconPlus />} to={NEW_THREAD_PATH}>
                        Start a thread
                    </ButtonLink>
                    <ButtonLink size="lg" iconEnd={<IconArrowRight />} to={FORUM_PATH}>
                        Open the forum
                    </ButtonLink>
                </div>
                {!hasFailed && (
                    <div className="mt-8">
                        <WeekSummary weekReplies={weekReplies} isLoaded={isLoaded} />
                    </div>
                )}
            </div>
            <HedgehogCodingGroup
                title="Four hedgehogs talking over their laptops"
                className="hidden h-auto w-72 shrink-0 self-center @3xl:block @5xl:w-80"
            />
        </header>
    )
}

function ThreadMeta({ thread, size }: { thread: ActiveThread; size: AvatarSize }): JSX.Element {
    return (
        <>
            <Faces repliers={uniqueRepliers(thread.replies)} size={size} max={THREAD_FACE_LIMIT} />
            <span className="min-w-0 truncate">
                <strong className="font-semibold tabular-nums text-primary">
                    {countOf(thread.replies.length, 'reply', 'replies')}
                </strong>{' '}
                this week
            </span>
            <span className="ml-auto shrink-0">
                <RelativeTime date={thread.replies[0].createdAt} tooltip={false} />
            </span>
        </>
    )
}

const leadCardHeight = 'min-h-[19rem]'
const leadQuote = 'text-lg leading-snug'
const sideTitle = 'line-clamp-2 min-h-[2lh] text-base font-bold leading-snug'
const sideQuote = 'line-clamp-2 min-h-[2lh] text-sm leading-snug'

function LeadThread({ thread }: { thread: ActiveThread }): JSX.Element {
    const quotedReply = quotedReplyOf(thread)
    return (
        <Card.Root padding="lg" className={`h-full ${leadCardHeight} ${pressableCard}`}>
            <div className="flex flex-1 flex-col items-start">
                <Badge color="brand" appearance="soft" size="md" icon={<IconTrending />}>
                    Busiest thread this week
                </Badge>
                <h3 className="m-0 mt-4 line-clamp-3 text-2xl font-bold leading-tight tracking-tight @2xl:text-[28px]">
                    <Link to={threadUrl(thread.post)} className={cardLinkTitle}>
                        {thread.post.attributes.subject}
                    </Link>
                </h3>
                <p className={`m-0 mt-4 text-secondary ${leadQuote}`}>
                    <PersonChip replier={quotedReply.replier} /> &ldquo;{quoteOf(quotedReply.body)}&rdquo;
                </p>
            </div>
            <Card.StatusBar className="gap-3">
                <ThreadMeta thread={thread} size="md" />
            </Card.StatusBar>
        </Card.Root>
    )
}

function SideThread({ thread }: { thread: ActiveThread }): JSX.Element {
    const quotedReply = quotedReplyOf(thread)
    return (
        <Card.Root className={`h-full ${pressableCard}`}>
            <div className="flex flex-1 flex-col gap-1.5">
                <h3 className={`m-0 ${sideTitle}`}>
                    <Link to={threadUrl(thread.post)} className={cardLinkTitle}>
                        {thread.post.attributes.subject}
                    </Link>
                </h3>
                <p className={`m-0 text-secondary ${sideQuote}`}>
                    <strong className="font-semibold text-primary">{firstName(quotedReply.replier)}:</strong> &ldquo;
                    {quoteOf(quotedReply.body)}&rdquo;
                </p>
            </div>
            <Card.StatusBar className="gap-2.5">
                <ThreadMeta thread={thread} size="sm" />
            </Card.StatusBar>
        </Card.Root>
    )
}

const talkGrid = 'grid gap-4 @3xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]'
const sideThreadList = 'm-0 grid list-none gap-4 p-0 @2xl:grid-cols-2 @3xl:grid-cols-1'

function TalkSkeleton(): JSX.Element {
    return (
        <div aria-hidden className={talkGrid}>
            <Card.Root padding="lg" className={leadCardHeight}>
                <div className="flex flex-1 flex-col">
                    <Skeleton shape="rect" width="11rem" height="1.5rem" />
                    <Skeleton lines={2} className="mt-4 text-2xl leading-tight @2xl:text-[28px]" />
                    <Skeleton lines={3} className={`mt-4 ${leadQuote}`} />
                </div>
                <Card.StatusBar>
                    <Skeleton shape="rect" width="9rem" height="1.25rem" />
                </Card.StatusBar>
            </Card.Root>
            <div className={sideThreadList}>
                {Array.from({ length: ACTIVE_THREAD_LIMIT - 1 }, (_, position) => (
                    <Card.Root key={position}>
                        <div className="flex flex-1 flex-col gap-1.5">
                            <Skeleton lines={2} className="text-base leading-snug" />
                            <Skeleton lines={2} className="text-sm leading-snug" />
                        </div>
                        <Card.StatusBar>
                            <Skeleton shape="rect" width="8rem" height="1.25rem" />
                        </Card.StatusBar>
                    </Card.Root>
                ))}
            </div>
        </div>
    )
}

function TalkOfTheTown({
    weekReplies,
    isLoaded,
    hasFailed,
}: {
    weekReplies: ReplyOnThread[]
    isLoaded: boolean
    hasFailed: boolean
}): JSX.Element {
    const rankedReplies = rankedWeekReplies(weekReplies)
    const [leadThread, ...sideThreads] = activeThreads(rankedReplies).slice(0, ACTIVE_THREAD_LIMIT)

    return (
        <section>
            <SectionHeading title="Talk of the town" />
            {hasFailed && (
                <EmptyState.Root outlined>
                    <EmptyState.Title>The latest replies didn&apos;t load</EmptyState.Title>
                    <EmptyState.Description>They are all still in the forum.</EmptyState.Description>
                    <EmptyState.Actions>
                        <ButtonLink to={FORUM_PATH} iconEnd={<IconArrowRight />}>
                            Open the forum
                        </ButtonLink>
                    </EmptyState.Actions>
                </EmptyState.Root>
            )}
            {!hasFailed && !isLoaded && <TalkSkeleton />}
            {!hasFailed && isLoaded && !leadThread && (
                <EmptyState.Root outlined>
                    <EmptyState.Title>Quiet week</EmptyState.Title>
                    <EmptyState.Description>
                        No replies in the last 7 days. Someone has to go first.
                    </EmptyState.Description>
                    <EmptyState.Actions>
                        <ButtonLink to={NEW_THREAD_PATH} variant="primary" icon={<IconPlus />}>
                            Start a thread
                        </ButtonLink>
                    </EmptyState.Actions>
                </EmptyState.Root>
            )}
            {!hasFailed && isLoaded && leadThread && (
                <div className={sideThreads.length > 0 ? talkGrid : 'grid'}>
                    <LeadThread thread={leadThread} />
                    {sideThreads.length > 0 && (
                        <ul className={sideThreadList}>
                            {sideThreads.map((thread) => (
                                <li key={thread.post.id} className="min-w-0">
                                    <SideThread thread={thread} />
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            )}
        </section>
    )
}

function QuestionTitle({ title }: { title: string }): JSX.Element {
    const lastSpace = title.lastIndexOf(' ')
    return (
        <h2 className="relative m-0 text-balance text-center text-4xl font-bold leading-[1.1] tracking-tight @2xl:text-5xl">
            {title.slice(0, lastSpace + 1)}
            <RoughAnnotation type="underline" color="yellow" strokeWidth={3} padding={[0, 0, 2, 0]}>
                {title.slice(lastSpace + 1)}
            </RoughAnnotation>
        </h2>
    )
}

function QuestionSide({
    role,
    color,
    label,
    quote,
    replier,
    threadPath,
}: {
    role: string
    color: ColorName
    label: string
    quote: string
    replier?: Replier
    threadPath: string
}): JSX.Element {
    return (
        <article className="group/card relative flex min-w-0 flex-col">
            <p className={`m-0 text-secondary ${kicker}`}>{role}</p>
            <h3 className="m-0 mt-2 text-2xl font-bold leading-tight tracking-tight">
                <Link
                    to={threadPath}
                    className='!text-primary !no-underline after:absolute after:inset-0 after:content-[""]'
                >
                    <Emphasis color={color}>{label}</Emphasis>
                </Link>
            </h3>
            <blockquote className="m-0 mt-4 text-pretty border-0 p-0 text-lg leading-normal text-primary decoration-dotted decoration-1 underline-offset-4 group-hover/card:underline">
                &ldquo;{quote}&rdquo;
            </blockquote>
            <p className="m-0 mt-auto flex min-h-8 items-center gap-2.5 pt-5 text-sm">
                {replier && (
                    <>
                        <Face replier={replier} />
                        <span>
                            <strong>{firstName(replier)}</strong>
                            <span className="text-secondary">, in the thread</span>
                        </span>
                    </>
                )}
            </p>
        </article>
    )
}

function QuestionOfTheMonth({ post }: { post?: ForumPost }): JSX.Element {
    const { debate } = forumPicks
    const threadPath = `/forum/p/${debate.permalink}`
    const [point, counterpoint] = debate.sides.map((side, position) => (
        <QuestionSide
            key={side.label}
            {...QUESTION_SIDES[position]}
            {...pickedReply(post, side.replyId, side.quote)}
            label={side.label}
            threadPath={threadPath}
        />
    ))
    return (
        <section aria-label="Question of the month">
            <div className="pb-9 @2xl:pb-11">
                <QuestionTitle title={debate.title} />
            </div>
            <div className="grid gap-x-8 gap-y-7 @2xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
                {point}
                <Separator orientation="vertical" className="hidden @2xl:block" />
                <Separator className="@2xl:hidden" />
                {counterpoint}
            </div>
            <div className="mt-8 flex justify-end">
                <ButtonLink to={threadPath} iconEnd={<IconArrowRight />}>
                    Pick a side
                </ButtonLink>
            </div>
        </section>
    )
}

function ReplierRow({
    standing,
    place,
    leaderReplyCount,
}: {
    standing: TopReplier
    place: number
    leaderReplyCount: number
}): JSX.Element {
    const { replier, replies } = standing
    const isLeader = place === 1
    return (
        <li className="group/card relative flex items-center gap-4 px-6 py-4">
            <span
                className={`w-5 shrink-0 text-center text-xl font-bold tabular-nums ${
                    isLeader ? 'text-primary' : 'text-muted'
                }`}
            >
                {place}
            </span>
            <Face replier={replier} size="lg" className={isLeader ? 'size-12' : undefined} />
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className="flex items-baseline justify-between gap-3">
                    <ProfilePreview replier={replier} render={<span className="min-w-0 truncate" />}>
                        <Link
                            to={profilePath(replier)}
                            className={`${cardLinkTitle} truncate font-bold ${isLeader ? 'text-lg' : 'text-15'}`}
                        >
                            {firstName(replier)}
                        </Link>
                    </ProfilePreview>
                    <span className="shrink-0 text-sm tabular-nums text-secondary">
                        {countOf(replies.length, 'reply', 'replies')}
                    </span>
                </div>
                <Meter.Root
                    value={replies.length}
                    max={leaderReplyCount}
                    aria-label={`${firstName(replier)}: ${countOf(replies.length, 'reply', 'replies')}`}
                >
                    <Meter.Track className="h-1.5">
                        <Meter.Indicator className={MEDAL_FILLS[place - 1]} />
                    </Meter.Track>
                </Meter.Root>
            </div>
        </li>
    )
}

const answerPanel = `flex min-h-[13rem] flex-1 flex-col justify-center gap-3 border-t ${hairline} p-6`
const replierRows = `m-0 flex list-none flex-col divide-y divide-[rgb(var(--text-primary)/0.1)] bg-[rgb(var(--text-primary)/0.035)] p-0 py-2 dark:bg-black/20`

function AnswerOfTheMonth({ answer }: { answer: ReplyOnThread }): JSX.Element {
    const { replier, post } = answer
    const askerName = post.attributes.profile?.data?.attributes?.firstName
    return (
        <div
            className={`group/card relative transition-[filter] duration-200 ease-out hover:brightness-[0.97] motion-reduce:transition-none dark:hover:brightness-110 ${answerPanel}`}
        >
            <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="m-0 text-sm font-semibold">
                    <Emphasis color={personColor(replier)}>{firstName(replier)}</Emphasis>&rsquo;s answer of the month
                </p>
                {isAnswerOf(answer) && (
                    <Badge color="green" size="md" icon={<IconCheck />}>
                        Solved
                    </Badge>
                )}
            </div>
            <p className="m-0 text-sm leading-snug text-secondary">
                {askerName ? `${askerName} asked: ` : 'In reply to: '}
                <Link to={threadUrl(post)} className={`${cardLinkTitle} font-semibold`}>
                    {post.attributes.subject}
                </Link>
            </p>
            <blockquote className="m-0 border-0 p-0 text-lg font-medium leading-snug text-primary">
                &ldquo;{quoteOf(answer.body)}&rdquo;
            </blockquote>
        </div>
    )
}

function TopRepliers({
    replies,
    isLoaded,
    className,
}: {
    replies: ReplyOnThread[]
    isLoaded: boolean
    className: string
}): JSX.Element | null {
    const ranked = topRepliers(replies)
    if (isLoaded && ranked.length === 0) return null
    const [leader] = ranked
    return (
        <section className={className}>
            <SectionHeading title="Top repliers this month" />
            <Card.Root padding="none" className="flex-1 overflow-hidden">
                {isLoaded ? (
                    <ol className={replierRows}>
                        {ranked.map((standing, position) => (
                            <ReplierRow
                                key={standing.replier.id}
                                standing={standing}
                                place={position + 1}
                                leaderReplyCount={leader.replies.length}
                            />
                        ))}
                    </ol>
                ) : (
                    <div aria-hidden className={replierRows}>
                        {Array.from({ length: SKELETON_REPLIER_ROWS }, (_, position) => (
                            <div key={position} className="flex items-center gap-4 px-6 py-4">
                                <span className="w-5" />
                                <Skeleton shape="circle" className={position === 0 ? 'size-12' : 'size-10'} />
                                <Skeleton lines={2} className={`flex-1 ${position === 0 ? 'text-lg' : 'text-15'}`} />
                            </div>
                        ))}
                    </div>
                )}
                {leader ? (
                    <AnswerOfTheMonth answer={answerOfTheMonth(leader.replies)} />
                ) : (
                    <div aria-hidden className={answerPanel}>
                        <Skeleton width="12rem" className="text-sm" />
                        <Skeleton lines={4} className="text-lg leading-snug" />
                    </div>
                )}
            </Card.Root>
        </section>
    )
}

function TrendingBrief({ thread }: { thread: TrendingThread }): JSX.Element {
    const [latestReply] = thread.replies
    return (
        <article className="group/card relative py-4">
            {thread.reason !== BUSY_PICK_REASON && (
                <p className={`m-0 mb-1.5 text-red dark:text-yellow ${kicker}`}>From your guide: {thread.reason}</p>
            )}
            <h3 className="m-0 line-clamp-2 text-15 font-bold leading-snug">
                <Link to={threadUrl(thread.post)} className={cardLinkTitle}>
                    {thread.post.attributes.subject}
                </Link>
            </h3>
            <p className="m-0 mt-1 line-clamp-2 text-13 text-secondary">{quoteOf(thread.post.attributes.body ?? '')}</p>
            {latestReply && (
                <p className="m-0 mt-2.5 flex items-center gap-2 text-13 text-secondary">
                    <Faces repliers={uniqueRepliers(thread.replies)} size="sm" max={THREAD_FACE_LIMIT} />
                    <span className="min-w-0 truncate">
                        <strong className="text-primary">{firstName(latestReply.replier)}</strong> replied{' '}
                        <RelativeTime date={latestReply.createdAt} tooltip={false} />
                    </span>
                </p>
            )}
        </article>
    )
}

const briefRows = 'm-0 flex list-none flex-col divide-y divide-[rgb(var(--text-primary)/0.1)] p-0'

function TrendingForYou({
    threads,
    isLoaded,
    className,
}: {
    threads: TrendingThread[]
    isLoaded: boolean
    className: string
}): JSX.Element | null {
    if (isLoaded && threads.length === 0) return null
    return (
        <section className={className}>
            <SectionHeading title="Trending for you" />
            <div className="border-y border-[rgb(var(--text-primary)/0.1)]">
                {isLoaded ? (
                    <ul aria-label="Trending threads" className={briefRows}>
                        {threads.map((thread) => (
                            <li key={thread.post.id}>
                                <TrendingBrief thread={thread} />
                            </li>
                        ))}
                    </ul>
                ) : (
                    <div aria-hidden className={briefRows}>
                        {Array.from({ length: TRENDING_LIMIT }, (_, position) => (
                            <div key={position} className="py-4">
                                <Skeleton className="w-4/5 text-15 leading-snug" />
                                <Skeleton lines={2} className="mt-1 text-13" />
                                <Skeleton className="mt-2.5 h-6 w-36 text-13" />
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </section>
    )
}

function useLearnForumData() {
    const activeSince = dayjs().subtract(WINDOW_DAYS, 'day').startOf('day').toISOString()
    const { questions, isFirstLoad, hasFailed } = useQuestions({
        limit: THREADS_PER_PAGE,
        initialPages: MAX_THREAD_PAGES,
        sort: ['activeAt:desc', 'id:desc'],
        fields: feedFields,
        populate: {
            ...feedPopulate,
            forumTags: questionsTagPopulate,
            resolvedBy: { fields: ['id'] },
            replies: replyPopulate,
        },
        filters: { activeAt: { $gte: activeSince } },
    })
    // SWR retries a failed request with isLoading true again, so the first settle decides the state.
    const [hasSettled, setHasSettled] = useState(false)
    if (!isFirstLoad && !hasFailed && !hasSettled) setHasSettled(true)

    const { questions: debateThreads } = useQuestions({
        limit: 1,
        fields: ['subject', 'permalink', 'resolved'],
        populate: { profile: { fields: ['firstName'] }, replies: replyPopulate },
        filters: { permalink: { $eq: forumPicks.debate.permalink } },
    })
    // The build's month in UTC, not the visitor's clock or time zone, so the server HTML and hydration agree.
    const { site } = useStaticQuery<{ site: { buildTime: string } }>(graphql`
        query LearnForumBuildTime {
            site {
                buildTime
            }
        }
    `)
    const isDebateCurrent = forumPicks.month === site.buildTime.slice(0, 7)
    const isHydrated = useIsHydrated()
    const replies = humanReplies(questions.data, AI_PROFILE_ID)
    const weekReplies = repliesSince(replies, dayjs().subtract(WEEK_DAYS, 'day').toISOString())
    const shownThreadIds = new Set(
        activeThreads(rankedWeekReplies(weekReplies))
            .slice(0, ACTIVE_THREAD_LIMIT)
            .map(({ post }) => post.id)
    )
    const hasLoadFailed = hasFailed && !hasSettled

    return {
        posts: questions.data,
        replies,
        weekReplies,
        monthReplies: repliesSince(replies, activeSince),
        shownThreadIds,
        debatePost: debateThreads.data[0] as ForumPost | undefined,
        isDebateCurrent,
        isHydrated,
        isLoaded: hasSettled,
        hasLoadFailed,
    }
}

export default function LearnForum(): JSX.Element {
    const {
        posts,
        replies,
        weekReplies,
        monthReplies,
        shownThreadIds,
        debatePost,
        isDebateCurrent,
        isHydrated,
        isLoaded,
        hasLoadFailed,
    } = useLearnForumData()
    const bottomColumn = 'flex min-w-0 flex-col only:col-span-full'
    const trendingFor = (guides: GuideProgress[]): JSX.Element => (
        <TrendingForYou
            threads={trendingForYou(posts, replies, startedGuideTags(guides), shownThreadIds, hasGuideTag)}
            isLoaded={isLoaded}
            className={bottomColumn}
        />
    )

    return (
        <div className="flex flex-col gap-16 pb-8 pt-2 leading-normal @2xl:pt-6">
            <Hero weekReplies={weekReplies} isLoaded={isLoaded} hasFailed={hasLoadFailed} />
            <TalkOfTheTown weekReplies={weekReplies} isLoaded={isLoaded} hasFailed={hasLoadFailed} />
            {isDebateCurrent && <QuestionOfTheMonth post={debatePost} />}
            {!hasLoadFailed && (
                <div className="grid gap-x-8 gap-y-12 empty:hidden @3xl:grid-cols-2">
                    <TopRepliers replies={monthReplies} isLoaded={isLoaded} className={bottomColumn} />
                    {isHydrated ? (
                        <WithGuideProgress volumes={PUBLISHED_POCKET_GUIDE_VOLUMES}>{trendingFor}</WithGuideProgress>
                    ) : (
                        <TrendingForYou threads={[]} isLoaded={false} className={bottomColumn} />
                    )}
                </div>
            )}
        </div>
    )
}
