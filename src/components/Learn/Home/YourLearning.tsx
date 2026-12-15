import React from 'react'
import { AnimatePresence, motion, MotionConfig, type Variants } from 'framer-motion'
import { feedFields, feedPopulate } from 'components/Forum/hooks'
import PostRow from 'components/Forum/PostRow'
import { questionsTagFilter, questionsTagForLabel } from 'components/Forum/questionTags'
import Link from 'components/Link'
import { Progress } from 'components/UI/Progress'
import { useSyncExternalStore } from 'components/UI/utils'
import usePocketGuideCounts from 'hooks/usePocketGuideCounts'
import { useQuestions } from 'hooks/useQuestions'
import { useUser } from 'hooks/useUser'
import { useApp } from '../../../context/App'
import { PUBLISHED_POCKET_GUIDE_VOLUMES, PocketGuideVolume, pocketGuideUrl } from '../../../constants/pocketGuides'
import { type BookPageEntry, learnChapterPath, useBookPages } from '../PocketGuides/bookModel'
import Cover from '../PocketGuides/Cover'
import OSButton from 'components/OSButton'
import usePostHog from 'hooks/usePostHog'
import {
    unreadChapters,
    useCompletedGuideIds,
    useMarkGuideCompleted,
    useReadChapterSlugs,
} from '../PocketGuides/chapterProgress'

const HELP_QUESTION_LIMIT = 3

export type GuideProgress = {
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
export function WithGuideProgress({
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

const removeAtOnce = { opacity: 0, transition: { duration: 0 } }

// AnimatePresence hands an exiting cover the current `custom`: the guides marked by a click on this page, not by another device.
function completionVariants(volumeId: string): { cover: Variants; stamp: Variants } {
    return {
        cover: {
            shown: { opacity: 1, y: 0, scale: 1, rotate: 0 },
            completed: (markedVolumeIds: string[]) =>
                markedVolumeIds.includes(volumeId)
                    ? {
                          opacity: [1, 1, 1, 0],
                          y: [0, -6, -6, -72],
                          scale: [1, 1.04, 1.04, 0.55],
                          rotate: [0, 0, 0, -10],
                          transition: { duration: 1.3, times: [0, 0.2, 0.6, 1], ease: 'easeInOut' },
                      }
                    : removeAtOnce,
        },
        stamp: {
            shown: { opacity: 0, scale: 1.8, rotate: -4 },
            completed: (markedVolumeIds: string[]) =>
                markedVolumeIds.includes(volumeId)
                    ? {
                          opacity: 1,
                          scale: 1,
                          rotate: -12,
                          transition: { delay: 0.15, type: 'spring', stiffness: 520, damping: 18 },
                      }
                    : removeAtOnce,
        },
    }
}

function GuideCover({
    guide,
    count,
    isMarked,
    onMarkCompleted,
}: {
    guide: GuideProgress
    count: number
    isMarked: boolean
    onMarkCompleted: () => void
}): JSX.Element {
    const variants = completionVariants(guide.volume.id)
    return (
        <motion.li
            layout="position"
            variants={variants.cover}
            initial={false}
            animate="shown"
            exit="completed"
            className="relative"
        >
            <motion.span
                aria-hidden="true"
                variants={variants.stamp}
                className="pointer-events-none absolute left-1/2 top-[30%] z-10 -ml-[3.25rem] w-[6.5rem] rounded-sm border-[3px] border-brand-green bg-primary py-1 text-center text-sm font-bold uppercase tracking-wider text-brand-green"
            >
                Completed
            </motion.span>
            <Cover placement="your_learning" volume={guide.volume} count={count} to={nextChapterPath(guide)} />
            <Progress.Root
                value={guide.readChapterCount}
                max={guide.chapterCount}
                className="mt-3"
                aria-label={`${guide.volume.title} chapters read`}
            >
                <Progress.Track>
                    <Progress.Indicator className={`bg-${guide.volume.token}`} />
                </Progress.Track>
            </Progress.Root>
            {guide.nextChapter ? (
                <span className="mt-1 block text-sm text-secondary tabular-nums">
                    {guide.readChapterCount} of {guide.chapterCount} chapters
                </span>
            ) : (
                <MarkCompletedButton volumeId={guide.volume.id} isMarked={isMarked} onMarked={onMarkCompleted} />
            )}
        </motion.li>
    )
}

function MarkCompletedButton({
    volumeId,
    isMarked,
    onMarked,
}: {
    volumeId: string
    isMarked: boolean
    onMarked: () => void
}): JSX.Element {
    const markGuideCompleted = useMarkGuideCompleted()
    const posthog = usePostHog()
    return (
        <OSButton
            type="button"
            variant="secondary"
            size="sm"
            width="full"
            className="mt-2"
            disabled={isMarked}
            onClick={() => {
                onMarked()
                markGuideCompleted(volumeId)
                posthog?.capture('pocket_guide_interaction', {
                    kind: 'guide_marked_completed',
                    placement: 'your_learning',
                    volume: volumeId,
                })
            }}
        >
            Mark as completed
        </OSButton>
    )
}

function GuideCovers({ guides }: { guides: GuideProgress[] }): JSX.Element {
    const counts = usePocketGuideCounts()
    const [markedVolumeIds, setMarkedVolumeIds] = React.useState<string[]>([])
    return (
        <ul className="peer m-0 mt-6 grid list-none grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] gap-6 p-0 empty:hidden">
            <AnimatePresence initial={false} custom={markedVolumeIds}>
                {guides.map((guide) => (
                    <GuideCover
                        key={guide.volume.id}
                        guide={guide}
                        count={counts[guide.volume.id] ?? 0}
                        isMarked={markedVolumeIds.includes(guide.volume.id)}
                        onMarkCompleted={() => setMarkedVolumeIds((volumeIds) => [...volumeIds, guide.volume.id])}
                    />
                ))}
            </AnimatePresence>
        </ul>
    )
}

function NoGuidesLine({ hasCompletedGuides }: { hasCompletedGuides: boolean }): JSX.Element {
    return (
        <p className="m-0 mt-6 text-secondary peer-[:not(:empty)]:hidden">
            {hasCompletedGuides ? "You've completed every guide you started." : "You haven't started a guide yet."}{' '}
            <Link to="/learn/pocket-guides" className="font-semibold text-red dark:text-yellow">
                Browse pocket guides
            </Link>
        </p>
    )
}

export const notArchivedOrResolved = [
    { $or: [{ resolved: { $null: true } }, { resolved: { $eq: false } }] },
    { $or: [{ archived: { $null: true } }, { archived: { $eq: false } }] },
]

export type VolumeWithForumTag = { volume: PocketGuideVolume; forumTag: string }

export function volumesWithForumTags(volumes: PocketGuideVolume[]): VolumeWithForumTag[] {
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
    helpQuestions,
}: {
    guides: GuideProgress[]
    profileId?: number
    isProfileSettled: boolean
    helpQuestions: boolean
}): JSX.Element {
    const startedGuides = guides.filter((guide) => guide.readChapterCount > 0)
    const completedGuideIds = useCompletedGuideIds()
    const shownGuides = startedGuides.filter((guide) => guide.nextChapter || !completedGuideIds.has(guide.volume.id))

    return (
        <MotionConfig reducedMotion="user">
            <GuideCovers guides={shownGuides} />
            {isProfileSettled && shownGuides.length === 0 && (
                <NoGuidesLine hasCompletedGuides={startedGuides.length > 0} />
            )}
            {isProfileSettled && !profileId && <SignInLine />}
            {isProfileSettled && profileId && helpQuestions && (
                <QuestionsToHelp profileId={profileId} startedVolumes={startedGuides.map(({ volume }) => volume)} />
            )}
        </MotionConfig>
    )
}

function subscribeToNothing(): () => void {
    return () => undefined
}

// The server snapshot is false, so a hydrating render cannot read this browser's stored progress yet.
export function useIsHydrated(): boolean {
    return useSyncExternalStore(
        subscribeToNothing,
        () => true,
        () => false
    )
}

/**
 * The guides the reader started, as covers with their progress, then forum questions they can help with. The Activity
 * section on your profile (`ProfileActivity`) passes `helpQuestions={false}` to show only the covers.
 */
export function YourGuides({ helpQuestions = true }: { helpQuestions?: boolean }): JSX.Element | null {
    const { user, isValidating } = useUser()
    const isHydrated = useIsHydrated()
    if (!isHydrated) return null
    return (
        <WithGuideProgress volumes={PUBLISHED_POCKET_GUIDE_VOLUMES}>
            {(guides) => (
                <LearningSections
                    guides={guides}
                    profileId={user?.profile?.id}
                    isProfileSettled={!isValidating}
                    helpQuestions={helpQuestions}
                />
            )}
        </WithGuideProgress>
    )
}

export default function YourLearning(): JSX.Element {
    return (
        <section>
            <h2 className="m-0 text-xl font-bold">Your learning</h2>
            <YourGuides />
        </section>
    )
}
