import React from 'react'
import { IconBadge, IconBook, IconCode, IconPlay, IconRocket, IconVideoCamera } from '@posthog/icons'
import { IconDiscord } from 'components/OSIcons'
import ReaderView from 'components/ReaderView'
import { TreeMenu } from 'components/TreeMenu'
import { useSyncExternalStore } from 'components/UI/utils'
import { useWindow } from '../../../context/Window'

// Kept apart from the Learn home: pages outside /learn import this file to show the Learn sidebar, so it must stay small.

/**
 * Pages that live outside /learn (like /startups) show the Learn sidebar when their URL has `?sidenav=learn`. Their
 * URL stays the same, so search engines and analytics see one page. Their canonical URL has no query string.
 */
const SIDENAV_PARAM = 'sidenav'
const LEARN_SIDENAV = 'learn'

/** A link to a page outside /learn that opens it with the Learn sidebar. */
export const withLearnSidebar = (path: string): string => `${path}?${SIDENAV_PARAM}=${LEARN_SIDENAV}`

// Founders hub is the existing /founders page.
const NAV_ITEMS = [
    { name: 'Learn' },
    { name: 'Pocket guides', url: '/learn', icon: <IconBook className="text-brand-purple" /> },
    { name: 'Videos', url: '/learn/videos', icon: <IconVideoCamera className="text-brand-tangerine" /> },
    { name: 'Prompts', url: '/learn/prompts', icon: <IconCode className="text-brand-blue" /> },
    { name: 'Playground', url: '/learn/playground', icon: <IconPlay className="text-brand-teal" /> },
    {
        name: 'Learn with friends',
        url: '/learn/friends',
        // Stroke the filled brand path so it matches the outline icons around it (same as the taskbar menu)
        icon: <IconDiscord className="text-blue" fill="none" stroke="currentColor" strokeWidth={1.2} />,
    },
    { name: 'You' },
    { name: 'Your learning', url: '/learn/you', icon: <IconBadge className="text-brand-green" /> },
    { name: 'Building a company?' },
    { name: 'Founders hub', url: '/founders', external: true, icon: <IconRocket className="text-primary" /> },
]

/** The Learn sidebar: the Learn home and its sections, and the pages from elsewhere on the site that it links to. */
export default function LearnSidebar(): JSX.Element {
    return <TreeMenu items={NAV_ITEMS} appearance="sidebar" />
}

const subscribe = () => () => undefined

/** The Learn window: a `ReaderView` with the Learn sidebar. The Learn home renders in it. */
export function LearnLayout({ children }: { children: React.ReactNode }): JSX.Element {
    return (
        <ReaderView
            title="Learn"
            hideTitle
            hideRightSidebar
            hideSidebarSearch
            hideMarkdownActions
            showQuestions={false}
            proseSize="base"
            leftSidebar={<LearnSidebar />}
        >
            <div className="@container not-prose">{children}</div>
        </ReaderView>
    )
}

/** True when this window's URL has `?sidenav=learn`. */
export function useHasLearnSidebar(): boolean {
    const { appWindow } = useWindow()
    // Prebuilt HTML has no query string, so this is false while React hydrates it. That keeps the first render the
    // same as the HTML. Pages opened from a link inside the site render with the sidebar from the start.
    const isClient = useSyncExternalStore(
        subscribe,
        () => true,
        () => false
    )
    if (!isClient) return false
    // The window's own location, so a window that is already open picks up the query when it comes to the front
    const search = appWindow?.location?.search ?? window.location.search
    return new URLSearchParams(search).get(SIDENAV_PARAM) === LEARN_SIDENAV
}

/**
 * The Learn sidebar when this window's URL has `?sidenav=learn`, or undefined. Pass it to the page's `ReaderView` as
 * `leftSidebar`.
 */
export function useLearnSidebar(): JSX.Element | undefined {
    return useHasLearnSidebar() ? <LearnSidebar /> : undefined
}
