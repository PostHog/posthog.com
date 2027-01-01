import React, { useMemo } from 'react'
import {
    IconBook,
    IconCalendar,
    IconCode,
    IconCursorClick,
    IconGraduationCap,
    IconHome,
    IconMapPin,
    IconMessage,
    IconNewspaper,
    IconRocket,
    IconUser,
    IconVideoCamera,
} from '@posthog/icons'
import { IconDiscord } from 'components/OSIcons'
import ReaderView from 'components/ReaderView'
import { TreeMenu } from 'components/TreeMenu'
import { useSyncExternalStore } from 'components/UI/utils'
import { useUser } from 'hooks/useUser'
import { useWindow } from '../../../context/Window'
import { captureLearnLinkClick } from '../learnTracking'

// Kept apart from the Learn home: pages outside /learn import this file to show the Learn sidebar, so it must stay small.

/**
 * Pages that live outside /learn (like /startups) show the Learn sidebar when their URL has `?sidenav=learn`. Their
 * URL stays the same, so search engines and analytics see one page. Their canonical URL has no query string.
 */
const SIDENAV_PARAM = 'sidenav'
const LEARN_SIDENAV = 'learn'

/** A link to a page outside /learn that opens it with the Learn sidebar. */
export const withLearnSidebar = (path: string): string => `${path}?${SIDENAV_PARAM}=${LEARN_SIDENAV}`

/**
 * The sidebar items. Profile opens your profile in the Learn window. Signed out, it opens `/community/profiles/me`,
 * which asks you to sign in, then opens your profile.
 */
const navItems = (profileUrl: string) => [
    { name: 'Home', url: '/learn', icon: <IconHome className="text-primary" /> },
    { name: 'Learn' },
    { name: 'Pocket guides', url: '/learn/pocket-guides', icon: <IconBook className="text-brand-purple" /> },
    { name: 'Videos', url: '/learn/videos', icon: <IconVideoCamera className="text-brand-tangerine" /> },
    { name: 'Prompts', url: '/learn/prompts', icon: <IconCode className="text-brand-blue" /> },
    { name: 'Playground', url: '/learn/playground', icon: <IconCursorClick className="text-brand-green-darker" /> },
    { name: 'Learn with friends' },
    { name: 'Forum', url: '/learn/forum', icon: <IconMessage className="text-green" /> },
    {
        name: 'Discord',
        url: '/learn/discord',
        // Stroke the filled brand path so it matches the outline icons around it (same as the taskbar menu)
        icon: <IconDiscord className="text-blue" fill="none" stroke="currentColor" strokeWidth={1.2} />,
    },
    { name: 'Creators', url: '/learn/creators', icon: <IconUser className="text-purple" /> },
    {
        name: 'Newsletter',
        url: withLearnSidebar('/newsletter'),
        icon: <IconNewspaper className="text-brand-tangerine" />,
    },
    { name: 'Founders and builders' },
    {
        name: 'Startup credits',
        url: withLearnSidebar('/startups'),
        icon: <IconRocket className="text-brand-tangerine" />,
    },
    { name: 'Events', url: withLearnSidebar('/events'), icon: <IconCalendar className="text-red" /> },
    { name: 'Hogpatch', url: withLearnSidebar('/hogpatch'), icon: <IconMapPin className="text-purple" /> },
    {
        name: 'PostHog on campus',
        url: withLearnSidebar('/on-campus'),
        icon: <IconGraduationCap className="text-blue" />,
    },
    { name: 'For you' },
    { name: 'Profile', url: profileUrl, icon: <IconUser className="text-green" /> },
]

/** The Learn sidebar: the Learn home and its sections, and the pages from elsewhere on the site that it links to. */
export default function LearnSidebar(): JSX.Element {
    const profileId = useUser().user?.profile?.id
    const items = useMemo(
        () => navItems(withLearnSidebar(profileId ? `/community/profiles/${profileId}` : '/community/profiles/me')),
        [profileId]
    )
    return (
        <div className="contents" onClickCapture={(event) => captureLearnLinkClick(event, 'sidebar')}>
            <TreeMenu items={items} appearance="sidebar" />
        </div>
    )
}

const subscribe = () => () => undefined

/** The Learn window: a `ReaderView` with the Learn sidebar. The Learn home and /events?sidenav=learn render in it. */
export function LearnLayout({
    children,
    padding = true,
    hideScrollFade = false,
}: {
    children: React.ReactNode
    padding?: boolean
    hideScrollFade?: boolean
}): JSX.Element {
    return (
        <ReaderView
            title="Learn"
            hideTitle
            hideRightSidebar
            hideSidebarSearch
            hideMarkdownActions
            padding={padding}
            hideScrollFade={hideScrollFade}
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
