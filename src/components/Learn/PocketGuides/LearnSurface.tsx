import React from 'react'
import { MDXProvider } from '@mdx-js/react'
import { graphql, useStaticQuery } from 'gatsby'
import { BookOpen, Check } from 'lucide-react'
import { MDXRenderer } from 'gatsby-plugin-mdx'
import Link from 'components/Link'
import OSButton from 'components/OSButton'
import { useAppWindows } from '../../../context/App'
import { useWindow } from '../../../context/Window'

import { pocketGuideDestination, volumeById, type PocketGuideVolume } from '../../../constants/pocketGuides'
import usePocketGuideCounts from '../../../hooks/usePocketGuideCounts'
import Cover from './Cover'
import { openPocketGuide } from './bookOpening'
import { EntryProvider, bookMdxComponents } from './bookComponents'
import { useEntry } from './bookContext'
import { learnChapterPath, learnChapterSlug, normalizeUrl, sectionPages, useBookPages } from './bookModel'
import { useMarkChapterRead, useReadChapterSlugs } from './chapterProgress'
import { isReaderWindowActive } from '../learnTracking'

interface LearnBodyNode {
    body: string
    fields: { slug: string }
}

/** Every guide body by url; `useStaticQuery` takes no variables, so read the whole shelf. */
function useBookBodies(): Map<string, string> {
    const data = useStaticQuery(graphql`
        query PocketGuideLearnBodiesQuery {
            pages: allMdx(filter: { fields: { slug: { regex: "/^/learn/[^/]+/pocket-guide/" } } }) {
                nodes {
                    body
                    fields {
                        slug
                    }
                }
            }
        }
    `)
    return React.useMemo(() => {
        const map = new Map<string, string>()
        ;(data?.pages?.nodes ?? []).forEach((node: LearnBodyNode) => {
            if (node?.fields?.slug) {
                map.set(normalizeUrl(pocketGuideDestination(node.fields.slug)), node.body)
            }
        })
        return map
    }, [data])
}

interface IntroContextValue {
    coverVolume?: PocketGuideVolume
    firstChapterPath?: string
    count: number
    coverRef: React.RefObject<HTMLDivElement>
    chaptersList: React.ReactNode
}

const IntroContext = React.createContext<IntroContextValue | null>(null)

// Defined once, outside the render. New component functions on every render would remount the
// intro and reset the chapter list's scroll position.

/**
 * `align="center"` lines the button up under a centered cover. `to` opens a given page instead of the
 * guide's first chapter, for a section's introduction page that has no cover.
 */
function StartReading({ align, to }: { align?: 'center'; to?: string }): JSX.Element | null {
    const intro = React.useContext(IntroContext)
    const destination = to ?? (intro?.coverVolume ? intro.firstChapterPath : undefined)
    if (!destination) return null
    return (
        <div className={`not-prose my-6 ${align === 'center' ? 'flex justify-center' : ''}`}>
            <OSButton asLink to={destination} variant="primary" size="md">
                Start reading <span aria-hidden="true">→</span>
            </OSButton>
        </div>
    )
}

function PocketGuideCover({ size = 'medium' }: { size?: 'small' | 'medium' }): JSX.Element | null {
    const intro = React.useContext(IntroContext)
    if (!intro?.coverVolume || !intro.firstChapterPath) return null
    return (
        <div
            ref={intro.coverRef}
            className={`not-prose mx-auto mb-6 w-full ${size === 'small' ? 'max-w-[180px]' : 'max-w-[210px]'}`}
        >
            <Cover
                volume={intro.coverVolume}
                count={intro.count}
                placement="product_docs"
                to={intro.firstChapterPath}
            />
        </div>
    )
}

/** Cover and Start reading on the left, the chapter list on the right; stacks when narrow. */
function CoverWithChapters({ size }: { size?: 'small' | 'medium' }): JSX.Element {
    const intro = React.useContext(IntroContext)
    return (
        <div className="not-prose my-6 grid gap-6 @lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <div className="[&>div:last-child]:mb-0">
                <PocketGuideCover size={size} />
                <StartReading align="center" />
            </div>
            {/* Out of flow when side by side, so the cover and button alone set the row height. */}
            <div className="relative">
                <div className="@lg:absolute @lg:inset-0">{intro?.chaptersList}</div>
            </div>
        </div>
    )
}

/**
 * A chapter's `#` heading, with "Chapter 01" above it in the intro eyebrow's style. The number sits
 * outside the h1, so the heading and the page title stay the chapter's own title.
 */
function ChapterHeading(props: React.HTMLAttributes<HTMLHeadingElement>): JSX.Element {
    const chapter = useEntry()?.entry.page
    return (
        <>
            {chapter ? (
                <p className="not-prose m-0 mb-[7.5px] flex items-center gap-1.5 text-[15px] font-normal leading-[36px] text-primary">
                    <BookOpen className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    Chapter {String(chapter).padStart(2, '0')}
                </p>
            ) : null}
            <h1 {...props} />
        </>
    )
}

const components = { ...bookMdxComponents, h1: ChapterHeading, StartReading, PocketGuideCover, CoverWithChapters }

interface LearnSurfaceProps {
    volumeId: string
    /** Empty or unknown falls back to the front matter. */
    chapter?: string
    /** This surface's route root, so in-page links stay in the Learn tab. */
    basePath: string
    /**
     * Limits the Learn tab to the pages with this `section:` frontmatter. The Learn root (no
     * `chapter`) opens the section's first page, and its pages link to each other.
     */
    section?: string
}

/** Mark a chapter read once its lower half shows; count engagement after ten visible seconds and reaching its end. */
function ChapterEngagement({
    volume,
    chapter,
    isFrontMatter,
}: {
    volume: string
    chapter: string
    isFrontMatter: boolean
}): JSX.Element {
    const halfwayRef = React.useRef<HTMLDivElement>(null)
    const endRef = React.useRef<HTMLDivElement>(null)
    const markChapterRead = useMarkChapterRead()
    const markChapterReadRef = React.useRef(markChapterRead)
    markChapterReadRef.current = markChapterRead
    const { windows } = useAppWindows()
    const { appWindow } = useWindow()
    const readerIsActive = isReaderWindowActive(windows, appWindow?.key)
    const readerIsActiveRef = React.useRef(readerIsActive)
    React.useEffect(() => {
        readerIsActiveRef.current = readerIsActive
    }, [readerIsActive])

    React.useEffect(() => {
        const halfway = halfwayRef.current
        const end = endRef.current
        if (!halfway || !end || !window.IntersectionObserver) return

        let visibleSeconds = 0
        let passedHalfway = false
        let reachedEnd = false
        let isMarkedRead = isFrontMatter
        let captured = false
        const isReaderInView = () => document.visibilityState === 'visible' && readerIsActiveRef.current
        const markReadIfHalfwayPassed = () => {
            if (isMarkedRead || !passedHalfway || !isReaderInView()) return
            markChapterReadRef.current(volume, chapter)
            isMarkedRead = true
        }
        const captureIfEngaged = () => {
            const posthog = window.posthog
            if (captured || !posthog || !isReaderInView() || visibleSeconds < 10 || !reachedEnd) return
            posthog.capture('learn_chapter_engaged', {
                volume,
                chapter,
                threshold: '10_visible_seconds_and_end_reached',
            })
            captured = true
        }

        const scrollViewport = end.closest('[data-radix-scroll-area-viewport]') as HTMLElement | null
        const root = scrollViewport && scrollViewport.scrollHeight > scrollViewport.clientHeight ? scrollViewport : null
        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (!entry.isIntersecting) continue
                    if (entry.target === halfway) passedHalfway = true
                    if (entry.target === end) reachedEnd = true
                }
                markReadIfHalfwayPassed()
                captureIfEngaged()
            },
            { root }
        )
        observer.observe(halfway)
        observer.observe(end)

        const timer = window.setInterval(() => {
            if (isReaderInView()) visibleSeconds += 1
            markReadIfHalfwayPassed()
            captureIfEngaged()
            if (isMarkedRead && captured) window.clearInterval(timer)
        }, 1000)

        return () => {
            observer.disconnect()
            window.clearInterval(timer)
        }
    }, [volume, chapter, isFrontMatter])

    return (
        <>
            {/* Covers the lower half, so a fast scroll past the midpoint still intersects it. */}
            <div
                ref={halfwayRef}
                className="pointer-events-none absolute inset-x-0 bottom-0 top-1/2"
                aria-hidden="true"
            />
            <div ref={endRef} className="h-px" aria-hidden="true" />
        </>
    )
}

/** One chapter of a volume, rendered in the docs reader. */
export default function LearnSurface({ volumeId, chapter, basePath, section }: LearnSurfaceProps): JSX.Element | null {
    const bookPages = useBookPages(volumeId)
    const bodies = useBookBodies()
    const counts = usePocketGuideCounts()
    const readChapterSlugs = useReadChapterSlugs(volumeId)
    const coverRef = React.useRef<HTMLDivElement>(null)

    const entry = React.useMemo(() => {
        if (bookPages.length === 0) {
            return undefined
        }
        if (chapter === undefined && section) {
            return sectionPages(bookPages, section)[0] || bookPages[0]
        }
        // A wrong url costs a click, not a dead end.
        return (chapter && bookPages.find((p) => learnChapterSlug(p) === chapter)) || bookPages[0]
    }, [bookPages, chapter, section])
    // A page in the section moves only between the section's pages; any other page keeps the whole book.
    const pages = React.useMemo(
        () => (section && entry?.section === section ? sectionPages(bookPages, section) : bookPages),
        [bookPages, entry, section]
    )

    const body = entry && bodies.get(normalizeUrl(entry.url))
    if (!entry || !body) {
        return null
    }

    const coverVolume = entry.isFrontMatter ? volumeById(volumeId) : undefined
    // Numbered pages only, so the Self-driving introduction is listed and its scout pages aren't.
    const chapters = pages.filter((page) => page.page)
    const firstChapter = chapters[0]
    const firstChapterPath = firstChapter ? learnChapterPath(basePath, firstChapter) : undefined
    const chapterPaths = new Set(chapters.map((page) => learnChapterPath(basePath, page)))
    const handleLinkClick = (event: React.MouseEvent<HTMLDivElement>) => {
        const href = (event.target as Element).closest('a')?.getAttribute('href')?.replace(/\/$/, '')
        if (!href) return
        // Any chapter link on the front matter opens the book, then lands on that chapter.
        if (!entry.isFrontMatter || !chapterPaths.has(href)) return
        const cover = coverRef.current?.querySelector<HTMLElement>('[data-pocket-guide-cover]') ?? null
        void openPocketGuide(event, cover, href)
    }

    const chaptersList =
        coverVolume && chapters.length > 0 ? (
            <nav
                aria-label={`${coverVolume.title} pocket guide chapters`}
                className="not-prose flex h-full flex-col rounded-sm border border-primary/70 bg-primary p-4 @sm:p-5"
            >
                <h2 className="mb-3 text-xl font-bold text-primary">Chapters</h2>
                {/* Beside the cover the box is capped at the cover's height, so a long list scrolls. */}
                <div className="scrollbar-hide min-h-0 flex-1 overflow-y-auto overscroll-contain">
                    <ol className="m-0 list-none p-0">
                        {chapters.map((page, index) => (
                            <li key={page.url}>
                                <Link
                                    to={learnChapterPath(basePath, page)}
                                    className="group flex items-baseline gap-2 py-1.5 text-base font-normal text-secondary no-underline transition-colors hover:text-primary"
                                >
                                    <span className="w-4 shrink-0 self-center">
                                        {readChapterSlugs.has(learnChapterSlug(page)) ? (
                                            <>
                                                <Check
                                                    className="size-4 text-green"
                                                    strokeWidth={2.5}
                                                    aria-hidden="true"
                                                />
                                                <span className="sr-only">Read: </span>
                                            </>
                                        ) : null}
                                    </span>
                                    <span className="min-w-0 underline-offset-4 group-hover:underline">
                                        {page.shortTitle}
                                    </span>
                                    <span
                                        aria-hidden="true"
                                        className="min-w-4 flex-1 border-b-2 border-dotted border-current opacity-40"
                                    />
                                    <span aria-hidden="true" className="shrink-0 text-sm tabular-nums opacity-70">
                                        {String(index + 1).padStart(2, '0')}
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ol>
                </div>
            </nav>
        ) : null
    // A body that places the chapters next to its cover skips the list after the body.
    const chaptersInline = body.includes('CoverWithChapters')

    const intro: IntroContextValue = {
        coverVolume,
        firstChapterPath,
        count: counts[volumeId] ?? 0,
        coverRef,
        chaptersList,
    }

    return (
        // ReaderView supplies the docs prose styles and padding for this surface.
        // Introductions end on the setup wizard; the padding keeps it off the window's bottom edge.
        <div
            className={`@container relative [&>div]:!p-0 ${entry.isFrontMatter ? 'pb-12' : ''}`}
            onClickCapture={handleLinkClick}
        >
            <EntryProvider value={{ entry, pages, basePath }}>
                <IntroContext.Provider value={intro}>
                    <MDXProvider components={components}>
                        <MDXRenderer>{body}</MDXRenderer>
                    </MDXProvider>
                </IntroContext.Provider>
            </EntryProvider>
            {!chaptersInline && chaptersList && <div className="mt-8">{chaptersList}</div>}
            <ChapterEngagement
                key={entry.url}
                volume={volumeId}
                chapter={entry.isFrontMatter ? 'introduction' : learnChapterSlug(entry)}
                isFrontMatter={entry.isFrontMatter}
            />
        </div>
    )
}
