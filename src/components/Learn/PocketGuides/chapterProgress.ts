import React, { useMemo } from 'react'

import { pocketGuideDestination } from '../../../constants/pocketGuides'
import { useAppActions } from '../../../context/App'
import { useUser } from '../../../hooks/useUser'
import {
    READ_CHAPTERS_STORAGE_KEY,
    parseProgress,
    readChapterSlugs,
    readLocalProgress,
    readStoredProgress,
    writeLocalProgress,
    type ReadChapterSlugsByVolume,
} from '../../../lib/learnProgress'
import { learnChapterPath, learnChapterSlug, normalizeUrl, type BookPageEntry } from './bookModel'

type ChapterMove = {
    volumeId: string
    pages: BookPageEntry[]
    basePath: string
    currentSlug: string
    targetHref: string
}

const progressChangeListeners = new Set<() => void>()

function markChapterRead(volumeId: string, chapterSlug: string): boolean {
    const progress = readLocalProgress()
    const chapterSlugs = readChapterSlugs(progress, volumeId)
    if (chapterSlugs.includes(chapterSlug)) return false
    writeLocalProgress({ ...progress, [volumeId]: [...chapterSlugs, chapterSlug] })
    progressChangeListeners.forEach((onProgressChange) => onProgressChange())
    return true
}

export function unreadChapters(bookPages: BookPageEntry[], readChapterSlugs: Set<string>): BookPageEntry[] {
    return bookPages.filter((page) => page.page && !readChapterSlugs.has(learnChapterSlug(page)))
}

function isLastUnreadChapter(bookPages: BookPageEntry[], readChapterSlugs: string[], chapterSlug: string): boolean {
    const unreadChapterSlugs = unreadChapters(bookPages, new Set(readChapterSlugs)).map(learnChapterSlug)
    return unreadChapterSlugs.length === 1 && unreadChapterSlugs[0] === chapterSlug
}

function isMoveToNextChapter({ pages, basePath, currentSlug, targetHref }: ChapterMove): boolean {
    const chapters = pages.filter((page) => page.page)
    const currentIndex = chapters.findIndex((page) => learnChapterSlug(page) === currentSlug)
    const nextChapter = currentIndex >= 0 ? chapters[currentIndex + 1] : undefined
    if (!nextChapter) return false
    const targetPath = normalizeUrl(pocketGuideDestination(targetHref.split(/[?#]/)[0]))
    return targetPath === learnChapterPath(basePath, nextChapter) || targetPath === normalizeUrl(nextChapter.url)
}

/** `bookPages` is the whole guide, not a section: reading its last unread chapter throws confetti. */
export function useMarkChapterRead(bookPages: BookPageEntry[]): (volumeId: string, chapterSlug: string) => void {
    const { user, syncLocalLearnProgress } = useUser()
    const { setConfetti } = useAppActions()
    const readProgress = useReadProgress()
    return (volumeId, chapterSlug) => {
        const finishesGuide = isLastUnreadChapter(bookPages, readChapterSlugs(readProgress, volumeId), chapterSlug)
        if (markChapterRead(volumeId, chapterSlug) && finishesGuide) setConfetti(true)
        if (user) syncLocalLearnProgress(user)
    }
}

export function useMarkChapterReadOnMove(bookPages: BookPageEntry[]): (move: ChapterMove) => void {
    const markChapterReadAndSync = useMarkChapterRead(bookPages)
    return (move) => {
        if (isMoveToNextChapter(move)) markChapterReadAndSync(move.volumeId, move.currentSlug)
    }
}

function subscribeToProgressChanges(onProgressChange: () => void): () => void {
    const handleStorageChange = (event: StorageEvent) => {
        if (event.key === null || event.key === READ_CHAPTERS_STORAGE_KEY) onProgressChange()
    }
    progressChangeListeners.add(onProgressChange)
    window.addEventListener('storage', handleStorageChange)
    return () => {
        progressChangeListeners.delete(onProgressChange)
        window.removeEventListener('storage', handleStorageChange)
    }
}

// @types/react 16 lacks useSyncExternalStore; importing the components/UI/utils shim would cycle modules.
const useSyncExternalStore = (
    React as typeof React & {
        useSyncExternalStore: <Snapshot>(
            subscribe: (onChange: () => void) => () => void,
            getSnapshot: () => Snapshot,
            getServerSnapshot: () => Snapshot
        ) => Snapshot
    }
).useSyncExternalStore

/** Chapters read per volume, from this browser and the signed-in profile together. */
export function useReadProgress(): ReadChapterSlugsByVolume {
    const storedProgress = useSyncExternalStore(subscribeToProgressChanges, readStoredProgress, () => null)
    const profileProgress = useUser().user?.learnProgress
    return useMemo(() => {
        const localProgress = parseProgress(storedProgress)
        const volumeIds = Array.from(new Set([...Object.keys(localProgress), ...Object.keys(profileProgress ?? {})]))
        return Object.fromEntries(
            volumeIds.map((volumeId) => [
                volumeId,
                Array.from(
                    new Set([
                        ...readChapterSlugs(localProgress, volumeId),
                        ...readChapterSlugs(profileProgress, volumeId),
                    ])
                ),
            ])
        )
    }, [storedProgress, profileProgress])
}

export function useReadChapterSlugs(volumeId: string): Set<string> {
    const readProgress = useReadProgress()
    return useMemo(() => new Set(readChapterSlugs(readProgress, volumeId)), [readProgress, volumeId])
}
