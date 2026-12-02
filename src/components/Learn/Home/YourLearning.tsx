import React from 'react'
import { Check } from 'lucide-react'
import { feedFields, feedPopulate } from 'components/Forum/hooks'
import PostRow from 'components/Forum/PostRow'
import { questionsTagFilter, questionsTagForLabel } from 'components/Forum/questionTags'
import Link from 'components/Link'
import { Progress } from 'components/UI/Progress'
import type { ColorName } from 'components/UI/colors'
import { useSyncExternalStore } from 'components/UI/utils'
import usePocketGuideCounts from 'hooks/usePocketGuideCounts'
import { useQuestions } from 'hooks/useQuestions'
import { useUser } from 'hooks/useUser'
import { useApp } from '../../../context/App'
import { PUBLISHED_POCKET_GUIDE_VOLUMES, PocketGuideVolume, pocketGuideUrl } from '../../../constants/pocketGuides'
import { type BookPageEntry, learnChapterPath, useBookPages } from '../PocketGuides/bookModel'
import Cover from '../PocketGuides/Cover'
import { unreadChapters, useReadChapterSlugs } from '../PocketGuides/chapterProgress'

const HELP_QUESTION_LIMIT = 3

const PROGRESS_COLOR_BY_TOKEN: Record<PocketGuideVolume['token'], ColorName> = {
    blue: 'blue',
    purple: 'purple',
    yellow: 'lemon',
    seagreen: 'teal',
    orange: 'tangerine',
    red: 'coral',
}

type GuideProgress = {
    volume: PocketGuideVolume
    chapterCount: number
    readChapterCount: number
    nextChapter?: BookPageEntry
}

function LearnGroup({ title, children }: { title: string; children: React.ReactNode }): JSX.Element {
    return (
        <div className="mt-8">
            <h3 className="m-0 text-lg font-bold">{title}</h3>
            {children}
        </div>
    )
}

function nextChapterPath({ volume, nextChapter }: GuideProgress): string {
    return nextChapter ? learnChapterPath(pocketGuideUrl(volume), nextChapter) : pocketGuideUrl(volume)
}

// useBookPages reads one volume per call, so each volume gets its own component instead of a hook in a loop.
function WithGuideProgress({
    volumes,
    guidesSoFar = [],
    children,
}: {
    volumes: PocketGuideVolume[]
    guidesSoFar?: GuideProgress[]
    children: (guides: GuideProgress[]) => JSX.Element
}): JSX.Element {
    const [volume, ...laterVolumes] = volumes
    const bookPages = useBookPages(volume?.id ?? '')
    const readSlugs = useReadChapterSlugs(volume?.id ?? '')
    if (!volume) return children(guidesSoFar)
    const chapterCount = bookPages.filter((page) => page.page).length
    const unreadGuideChapters = unreadChapters(bookPages, readSlugs)
    const guide = {
        volume,
        chapterCount,
        readChapterCount: chapterCount - unreadGuideChapters.length,
        nextChapter: unreadGuideChapters[0],
    }
    return (
        <WithGuideProgress volumes={laterVolumes} guidesSoFar={[...guidesSoFar, guide]}>
            {children}
        </WithGuideProgress>
    )
}

function InProgressGuide({ guide, count }: { guide: GuideProgress; count: number }): JSX.Element {
    return (
        <li>
            <Cover placement="your_learning" volume={guide.volume} count={count} to={nextChapterPath(guide)} />
            <Progress.Root
                value={guide.readChapterCount}
                max={guide.chapterCount}
                color={PROGRESS_COLOR_BY_TOKEN[guide.volume.token]}
                className="mt-3"
                aria-label={`${guide.volume.title} chapters read`}
            >
                <Progress.Track>
                    <Progress.Indicator />
                </Progress.Track>
            </Progress.Root>
            <span className="mt-1 block text-sm text-secondary tabular-nums">
                {guide.readChapterCount} of {guide.chapterCount} chapters
            </span>
        </li>
    )
}

function InProgressGuides({ guides }: { guides: GuideProgress[] }): JSX.Element {
    const counts = usePocketGuideCounts()
    return (
        <ul className="m-0 mt-6 grid list-none grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] gap-6 p-0">
            {guides.map((guide) => (
                <InProgressGuide key={guide.volume.id} guide={guide} count={counts[guide.volume.id] ?? 0} />
            ))}
        </ul>
    )
}

function FinishedGuides({ guides }: { guides: GuideProgress[] }): JSX.Element {
    const counts = usePocketGuideCounts()
    return (
        <LearnGroup title="Finished">
            <ul className="m-0 mt-3 grid list-none grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))] gap-4 p-0">
                {guides.map((guide) => (
                    <li key={guide.volume.id}>
                        <Cover
                            placement="your_learning"
                            volume={guide.volume}
                            count={counts[guide.volume.id] ?? 0}
                            to={pocketGuideUrl(guide.volume)}
                        />
                        <span className="mt-2 flex items-center gap-1 text-xs text-secondary tabular-nums">
                            {guide.chapterCount} chapters
                            <Check className="size-3.5 text-green" strokeWidth={2.5} aria-hidden="true" />
                        </span>
                    </li>
                ))}
            </ul>
        </LearnGroup>
    )
}

function NoGuidesLine(): JSX.Element {
    return (
        <p className="m-0 mt-6 text-secondary">
            You haven't started a guide yet.{' '}
            <Link to="/learn" className="font-semibold text-red dark:text-yellow">
                Browse pocket guides
            </Link>
        </p>
    )
}

const notArchivedOrResolved = [
    { $or: [{ resolved: { $null: true } }, { resolved: { $eq: false } }] },
    { $or: [{ archived: { $null: true } }, { archived: { $eq: false } }] },
]

type VolumeWithForumTag = { volume: PocketGuideVolume; forumTag: string }

function volumesWithForumTags(volumes: PocketGuideVolume[]): VolumeWithForumTag[] {
    return volumes.flatMap((volume) => {
        const forumTag = questionsTagForLabel(volume.docsProduct?.replace(/-/g, ' '))
        return forumTag ? [{ volume, forumTag }] : []
    })
}

function OpenQuestionList({
    profileId,
    taggedVolumes,
}: {
    profileId: number
    taggedVolumes: VolumeWithForumTag[]
}): JSX.Element | null {
    const { questions } = useQuestions({
        limit: HELP_QUESTION_LIMIT,
        sort: ['createdAt:desc'],
        fields: feedFields,
        populate: feedPopulate,
        filters: {
            profile: { id: { $ne: profileId } },
            subject: { $ne: '' },
            $and: [
                ...notArchivedOrResolved,
                { $or: taggedVolumes.map(({ forumTag }) => questionsTagFilter(forumTag)) },
            ],
        },
    })
    const unansweredFirst = [...questions.data].sort(
        (first, second) =>
            Number((first.attributes.numReplies ?? 0) > 0) - Number((second.attributes.numReplies ?? 0) > 0)
    )
    const startedGuideTagSlugs = taggedVolumes.map(({ forumTag }) => forumTag)
    const startedGuideTagIds = unansweredFirst
        .flatMap((post) => post.attributes.forumTags?.data ?? [])
        .filter((tag) => startedGuideTagSlugs.includes(tag.attributes.slug))
        .map((tag) => tag.id)

    if (unansweredFirst.length === 0) return null

    return (
        <LearnGroup title="Questions you can help with">
            <ul className="m-0 mt-3 list-none overflow-hidden rounded-md border border-primary bg-primary p-0 leading-normal [&>li:last-child]:border-b-0">
                {unansweredFirst.map((post) => (
                    <PostRow
                        key={post.id}
                        post={post}
                        showTopic={false}
                        showPin={false}
                        filterTagIds={startedGuideTagIds}
                    />
                ))}
            </ul>
        </LearnGroup>
    )
}

function QuestionsToHelp({
    profileId,
    startedVolumes,
}: {
    profileId: number
    startedVolumes: PocketGuideVolume[]
}): JSX.Element | null {
    const taggedVolumes = volumesWithForumTags(startedVolumes)
    if (taggedVolumes.length === 0) return null
    return <OpenQuestionList profileId={profileId} taggedVolumes={taggedVolumes} />
}

function SignInLine(): JSX.Element {
    const { openSignIn } = useApp()
    return (
        <p className="m-0 mt-8 text-secondary">
            Your progress is saved in this browser.{' '}
            <button type="button" onClick={() => openSignIn()} className="font-semibold text-red dark:text-yellow">
                Sign in
            </button>{' '}
            to keep it on every device and to see forum questions you can answer.
        </p>
    )
}

function LearningSections({
    guides,
    profileId,
    isProfileSettled,
}: {
    guides: GuideProgress[]
    profileId?: number
    isProfileSettled: boolean
}): JSX.Element {
    const startedGuides = guides.filter((guide) => guide.readChapterCount > 0)
    const inProgressGuides = startedGuides.filter((guide) => guide.nextChapter)
    const finishedGuides = startedGuides.filter((guide) => !guide.nextChapter)

    return (
        <>
            {inProgressGuides.length > 0 && <InProgressGuides guides={inProgressGuides} />}
            {finishedGuides.length > 0 && <FinishedGuides guides={finishedGuides} />}
            {isProfileSettled && startedGuides.length === 0 && <NoGuidesLine />}
            {isProfileSettled && !profileId && <SignInLine />}
            {isProfileSettled && profileId && (
                <QuestionsToHelp profileId={profileId} startedVolumes={startedGuides.map(({ volume }) => volume)} />
            )}
        </>
    )
}

function subscribeToNothing(): () => void {
    return () => undefined
}

// The server snapshot is false, so a hydrating render cannot read this browser's stored progress yet.
function useIsHydrated(): boolean {
    return useSyncExternalStore(
        subscribeToNothing,
        () => true,
        () => false
    )
}

export default function YourLearning(): JSX.Element {
    const { user, isValidating } = useUser()
    const isHydrated = useIsHydrated()
    const profileId = user?.profile?.id

    return (
        <section>
            <h2 className="m-0 text-xl font-bold">Your learning</h2>
            {isHydrated && (
                <WithGuideProgress volumes={PUBLISHED_POCKET_GUIDE_VOLUMES}>
                    {(guides) => (
                        <LearningSections guides={guides} profileId={profileId} isProfileSettled={!isValidating} />
                    )}
                </WithGuideProgress>
            )}
        </section>
    )
}
