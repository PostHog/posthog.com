import React from 'react'
import {
    IconActivity,
    IconBook,
    IconBuilding,
    IconCalendar,
    IconChat,
    IconCode,
    IconCursorClick,
    IconGraduationCap,
    IconHome,
    IconMapPin,
    IconNewspaper,
    IconRocket,
    IconTrending,
    IconUser,
    IconVideoCamera,
} from '@posthog/icons'
import { IconDiscord } from 'components/OSIcons'
import ReaderView from 'components/ReaderView'
import { TreeMenu } from 'components/TreeMenu'
import { useSyncExternalStore } from 'components/UI/utils'
import { useWindow } from '../../../context/Window'

// Kept apart from the Learn home: /startups, /students, /newsletter, and /events import this file, so it must stay small.

/**
 * Pages that live outside /learn (like /startups) show the Learn sidebar when their URL has `?sidenav=learn`. Their
 * URL stays the same, so search engines and analytics see one page. Their canonical URL has no query string.
 */
const SIDENAV_PARAM = 'sidenav'
const LEARN_SIDENAV = 'learn'

/** A link to a page outside /learn that opens it with the Learn sidebar. */
export const withLearnSidebar = (path: string): string => `${path}?${SIDENAV_PARAM}=${LEARN_SIDENAV}`

// Blank pages for sidebar items that do not have content yet. Each one shows only its heading and description.
export const PLACEHOLDER_SECTIONS = {
    partners: { heading: 'Partners', description: 'Partners who build with PostHog.' },
    hogpatch: { heading: 'Hogpatch', description: 'Hogpatch, for YC batches.' },
    profile: { heading: 'Profile', description: 'Your community profile.' },
    activity: { heading: 'Activity', description: 'Everything you’ve done across posthog.com.' },
    stats: { heading: 'Stats', description: 'What you’ve finished and the people you’ve helped.' },
}

const SOON_BADGE = { title: 'Soon' }

const NAV_ITEMS = [
    { name: 'Home', url: '/learn', icon: <IconHome className="text-primary" /> },
    { name: 'Learn' },
    { name: 'Pocket guides', url: '/learn/pocket-guides', icon: <IconBook className="text-brand-purple" /> },
    { name: 'Videos', url: '/learn/videos', icon: <IconVideoCamera className="text-brand-tangerine" /> },
    { name: 'Prompts', url: '/learn/prompts', icon: <IconCode className="text-brand-blue" /> },
    { name: 'Playground', url: '/learn/playground', icon: <IconCursorClick className="text-brand-green-darker" /> },
    { name: 'Learn with friends' },
    { name: 'Forum', url: '/learn/forum', icon: <IconChat className="text-brand-purple" /> },
    {
        name: 'Discord',
        url: '/learn/discord',
        // Stroke the filled brand path so it matches the outline icons around it (same as the taskbar menu)
        icon: <IconDiscord className="text-blue" fill="none" stroke="currentColor" strokeWidth={1.2} />,
    },
    { name: 'Partners', url: '/learn/partners', icon: <IconBuilding className="text-purple" /> },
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
    { name: 'Hogpatch', url: '/learn/hogpatch', icon: <IconMapPin className="text-purple" /> },
    {
        name: 'PostHog on campus',
        url: withLearnSidebar('/students'),
        icon: <IconGraduationCap className="text-blue" />,
    },
    { name: 'For you' },
    { name: 'Profile', url: '/learn/profile', icon: <IconUser className="text-green" /> },
    { name: 'Activity', url: '/learn/activity', icon: <IconActivity className="text-blue" /> },
    { name: 'Stats', url: '/learn/stats', icon: <IconTrending className="text-brand-tangerine" /> },
].map((item) => {
    const slug = item.url?.replace('/learn/', '') ?? ''
    if (!(slug in PLACEHOLDER_SECTIONS)) return item
    return { ...item, badge: SOON_BADGE }
})

/** The Learn sidebar: the Learn home and its sections, and the pages from elsewhere on the site that it links to. */
export default function LearnSidebar(): JSX.Element {
    return <TreeMenu items={NAV_ITEMS} appearance="sidebar" />
}

const subscribe = () => () => undefined

/** The Learn window: a `ReaderView` with the Learn sidebar. The Learn home and /events?sidenav=learn render in it. */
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
