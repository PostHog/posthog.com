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

// Not a volume id: the profile's learnProgress merge unions any key holding a string list, so completions sync for free.
const COMPLETED_GUIDES_KEY = '_completed'

function addToLocalProgress(listKey: string, slug: string): void {
    const progress = readLocalProgress()
    const slugs = readChapterSlugs(progress, listKey)
    if (slugs.includes(slug)) return
    writeLocalProgress({ ...progress, [listKey]: [...slugs, slug] })
    progressChangeListeners.forEach((onProgressChange) => onProgressChange())
}

export function unreadChapters(bookPages: BookPageEntry[], readChapterSlugs: Set<string>): BookPageEntry[] {
    return bookPages.filter((page) => page.page && !readChapterSlugs.has(learnChapterSlug(page)))
}

function isMoveToNextChapter({ pages, basePath, currentSlug, targetHref }: ChapterMove): boolean {
    const chapters = pages.filter((page) => page.page)
    const currentIndex = chapters.findIndex((page) => learnChapterSlug(page) === currentSlug)
    const nextChapter = currentIndex >= 0 ? chapters[currentIndex + 1] : undefined
    if (!nextChapter) return false
    const targetPath = normalizeUrl(pocketGuideDestination(targetHref.split(/[?#]/)[0]))
    return targetPath === learnChapterPath(basePath, nextChapter) || targetPath === normalizeUrl(nextChapter.url)
}

export function useMarkChapterRead(): (volumeId: string, chapterSlug: string) => void {
    const { user, syncLocalLearnProgress } = useUser()
    return (volumeId, chapterSlug) => {
        addToLocalProgress(volumeId, chapterSlug)
        if (user) syncLocalLearnProgress(user)
    }
}

export function useMarkGuideCompleted(): (volumeId: string) => void {
    const { user, syncLocalLearnProgress } = useUser()
    const { setConfetti } = useAppActions()
    return (volumeId) => {
        addToLocalProgress(COMPLETED_GUIDES_KEY, volumeId)
        setConfetti(true)
        if (user) syncLocalLearnProgress(user)
    }
}

export function useMarkChapterReadOnMove(): (move: ChapterMove) => void {
    const markChapterReadAndSync = useMarkChapterRead()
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

export function useCompletedGuideIds(): Set<string> {
    return useReadChapterSlugs(COMPLETED_GUIDES_KEY)
}
