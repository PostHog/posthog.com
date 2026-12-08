import React, { useState } from 'react'
import {
    IconBadge,
    IconBook,
    IconCalendar,
    IconChat,
    IconCode,
    IconGraph,
    IconHome,
    IconMessage,
    IconNewspaper,
    IconPlay,
    IconPlaylist,
    IconRocket,
    IconSparkles,
    IconStar,
    IconStore,
    IconUser,
    IconVideoCamera,
} from '@posthog/icons'
import { Logo } from '@posthog/brand/logo'
import { IconDiscord } from 'components/OSIcons'
import Link from 'components/Link'
import ReaderView from 'components/ReaderView'
import { TreeMenu } from 'components/TreeMenu'
import SEO from 'components/seo'
import { SearchInput } from 'components/UI/SearchInput'
import ShelfCover from 'components/Learn/PocketGuides/ShelfCover'
import usePocketGuideCounts from '../../../hooks/usePocketGuideCounts'
import usePostHog from '../../../hooks/usePostHog'
import { PUBLISHED_POCKET_GUIDE_VOLUMES } from '../../../constants/pocketGuides'
import PlaygroundPreview from './PlaygroundPreview'
import PromptLibrary from './PromptLibrary'
import LearnWithFriends from './LearnWithFriends'
import LearnForum from './LearnForum'
import NextLiveSession from './NextLiveSession'
import YourLearning from './YourLearning'
import VideoLibrary from '../LearnTV/VideoLibrary'

export type LearnHomeSection = 'pocket-guides' | 'videos' | 'prompts' | 'playground' | 'friends' | 'forum' | 'you'

const SECTIONS: Record<LearnHomeSection, { title: string; description: string }> = {
    'pocket-guides': {
        title: 'Learn – PostHog',
        description:
            'Guides, videos, agent prompts, and real apps to tinker with. Learn PostHog however works best for you.',
    },
    videos: {
        title: 'Videos – Learn – PostHog',
        description: 'Short lessons about PostHog products. For your viewing pleasure.',
    },
    prompts: {
        title: 'Prompts for your agent – Learn – PostHog',
        description: 'Prompts that teach you PostHog using your own code and data. Copy one into your coding agent.',
    },
    playground: {
        title: 'Tinker with Twig – Learn – PostHog',
        description:
            'Twig is a demo vacation rental site with PostHog built in. Click around, then see the events behind it.',
    },
    friends: {
        title: 'Learn with friends – Learn – PostHog',
        description:
            'See what other builders shipped with PostHog, join their conversations, and find them on Discord.',
    },
    forum: {
        title: 'Forum – Learn with friends – Learn – PostHog',
        description: 'Forum threads about the pocket guides, and the questions that still wait on a human answer.',
    },
    you: {
        title: 'Your learning – Learn – PostHog',
        description: 'Your pocket guide progress and forum questions you can answer.',
    },
}

const SECTIONS_WITHOUT_HERO: LearnHomeSection[] = ['you', 'forum']

// Founders hub is the existing /founders page.
const NAV_ITEMS = [
    { name: 'Learn' },
    { name: 'Pocket guides', url: '/learn', icon: <IconBook className="text-brand-purple" /> },
    { name: 'Videos', url: '/learn/videos', icon: <IconVideoCamera className="text-brand-tangerine" /> },
    { name: 'Prompts', url: '/learn/prompts', icon: <IconCode className="text-brand-blue" /> },
    { name: 'Playground', url: '/learn/playground', icon: <IconPlay className="text-brand-teal" /> },
    { name: 'Learn with friends' },
    { name: 'Home', url: '/learn/friends', icon: <IconHome className="text-blue" /> },
    { name: 'Forum', url: '/learn/forum', icon: <IconChat className="text-brand-purple" /> },
    {
        name: 'Discord',
        url: 'https://discord.gg/posthog',
        // Stroke the filled brand path so it matches the outline icons around it (same as the taskbar menu)
        icon: <IconDiscord className="text-blue" fill="none" stroke="currentColor" strokeWidth={1.2} />,
    },
    { name: 'Events', url: '/events', icon: <IconCalendar className="text-brand-tangerine" /> },
    { name: 'Newsletter + blog', url: '/newsletter', icon: <IconNewspaper className="text-brand-teal" /> },
    {
        name: 'Building a company',
        url: '/founders',
        icon: <IconRocket className="text-primary" />,
        children: [
            { name: 'Founders hub', url: '/founders' },
            { name: 'Startups', url: '/startups' },
            { name: 'Students', url: '/students' },
        ],
    },
    { name: 'Merch', url: '/merch', icon: <IconStore className="text-brand-green" /> },
    { name: 'You' },
    { name: 'Your learning', url: '/learn/you', icon: <IconBadge className="text-brand-green" /> },
    { name: 'Your profile', url: '/community/profiles/me', icon: <IconUser className="text-blue" /> },
    { name: 'Your posts', disabled: true, icon: <IconMessage />, badge: { title: 'Soon' } },
    { name: 'Your certificates', disabled: true, icon: <IconStar />, badge: { title: 'Soon' } },
    { name: 'Your PostHog usage', disabled: true, icon: <IconGraph />, badge: { title: 'Soon' } },
    { name: 'Picked for you', disabled: true, icon: <IconSparkles />, badge: { title: 'Soon' } },
    { name: 'Shorts', disabled: true, icon: <IconPlaylist />, badge: { title: 'Soon' } },
]

const START_LINKS = [
    {
        label: 'Read: Product Analytics',
        to: '/learn/product-analytics/pocket-guide',
        icon: <IconBook className="size-4 shrink-0 text-brand-purple" />,
    },
    {
        label: 'Prompt: Start with your product',
        to: '/learn/product-analytics/agent-prompts-and-mcp',
        icon: <IconCode className="size-4 shrink-0 text-brand-blue" />,
    },
]

/**
 * The "PostHog Learn" lockup: the hedgehog logomark from `@posthog/brand`, then "PostHog Learn" in RoundHog.
 * The sizes follow the brand's landscape lockup: the mark is 1.48x the cap height, the gap is 0.64x, and the mark's
 * bottom sits 0.27x below the baseline. At 22px RoundHog (16px caps) that is a 44px mark and a 10px gap.
 * Dark mode uses the mono white mark, the same as the homepage, because the hedgehog's head is black.
 */
function LearnLogo(): JSX.Element {
    return (
        <p className="m-0 mb-6 flex items-end gap-2.5 text-primary">
            <Logo.Logomark size={44} aria-hidden="true" className="dark:hidden" />
            <Logo.Logomark variant="mono" color="white" size={44} aria-hidden="true" className="hidden dark:block" />
            <span className="mb-[1.5px] font-rounded text-[22px] font-bold leading-none">PostHog Learn</span>
        </p>
    )
}

function Hero(): JSX.Element {
    return (
        <section className="@container mb-8 flex gap-8 rounded-md border border-primary bg-white p-6 dark:bg-dark @xl:p-8">
            <div className="min-w-0 max-w-xl flex-1">
                <LearnLogo />
                <h1 className="m-0 text-3xl font-bold leading-tight @xl:text-4xl">
                    Build better products with {/* The same highlight as the homepage headline (`Home/HeroCopy`). */}
                    <span className="rounded-md bg-blue/10 px-1 text-blue dark:bg-blue/20">data and agents</span>
                </h1>
                <p className="mb-0 mt-4 text-lg leading-relaxed text-secondary">
                    Guides, videos, agent prompts, and real apps to tinker with. Learn PostHog however works best for
                    you.
                </p>
                <div className="mt-6 border-t border-primary pt-5">
                    <p className="m-0 text-sm font-bold text-secondary">New here? Start with one of these.</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                        {START_LINKS.map(({ label, to, icon }) => (
                            <Link
                                key={to}
                                to={to}
                                className="inline-flex items-center gap-2 rounded border border-primary bg-primary px-3 py-1.5 text-sm font-bold !text-primary !no-underline hover:bg-accent"
                            >
                                {icon}
                                {label}
                            </Link>
                        ))}
                    </div>
                </div>
                <NextLiveSession />
            </div>
        </section>
    )
}

function PocketGuideCollection(): JSX.Element {
    const counts = usePocketGuideCounts()
    const posthog = usePostHog()
    const [query, setQuery] = useState('')
    const q = query.trim().toLowerCase()
    const volumes = PUBLISHED_POCKET_GUIDE_VOLUMES.filter(
        (volume) => !q || `${volume.title} ${volume.description}`.toLowerCase().includes(q)
    )
    return (
        <section>
            <div className="flex items-baseline justify-between gap-4">
                <h2 className="m-0 text-xl font-bold">Pocket guides</h2>
                <Link
                    to="/learn/you"
                    className="shrink-0 whitespace-nowrap text-sm font-semibold text-primary hover:underline"
                    onClick={() =>
                        posthog?.capture('pocket_guide_interaction', {
                            kind: 'your_learning_link_click',
                            placement: 'learn_home',
                        })
                    }
                >
                    Your learning &rarr;
                </Link>
            </div>
            <p className="mb-0 mt-1 min-h-[2lh] text-secondary">
                PostHog use case guides, in your pocket. Spot what's happening in your product, then fix it in a click.
            </p>
            <SearchInput
                value={query}
                onValueChange={setQuery}
                appearance="pill"
                placeholder="Search pocket guides"
                aria-label="Search pocket guides"
                className="mt-5 w-full @md:w-80"
            />
            {volumes.length === 0 && (
                <p className="mb-0 mt-6 rounded-md border border-dashed border-primary p-6 text-center text-secondary">
                    No pocket guides match. Try another word, like "replay" or "flags".
                </p>
            )}
            {/* One collection for now. Group the guides into shelves when there are more of them. */}
            <ul className="m-0 mt-6 grid list-none grid-cols-2 gap-6 p-0 @lg:grid-cols-3 @3xl:grid-cols-4 @5xl:grid-cols-5">
                {volumes.map((volume) => (
                    <li key={volume.id}>
                        <ShelfCover volume={volume} count={counts[volume.id] ?? 0} />
                    </li>
                ))}
            </ul>
        </section>
    )
}

/** The Learn home at `/learn`, `/learn/videos`, `/learn/prompts`, `/learn/playground`, `/learn/friends`, `/learn/forum`, and `/learn/you`: a sidebar, the hero (not on `/learn/you` or `/learn/forum`), then one section. */
export default function LearnHome({ section }: { section: LearnHomeSection }): JSX.Element {
    const { title, description } = SECTIONS[section]
    return (
        <>
            <SEO title={title} description={description} image="/images/og/default.png" />
            <ReaderView
                title="Learn"
                hideTitle
                hideRightSidebar
                hideSidebarSearch
                hideMarkdownActions
                showQuestions={false}
                proseSize="base"
                leftSidebar={<TreeMenu items={NAV_ITEMS} appearance="sidebar" />}
            >
                <div className="@container not-prose">
                    {!SECTIONS_WITHOUT_HERO.includes(section) && <Hero />}
                    {section === 'pocket-guides' && <PocketGuideCollection />}
                    {section === 'videos' && <VideoLibrary />}
                    {section === 'prompts' && <PromptLibrary />}
                    {section === 'playground' && <PlaygroundPreview />}
                    {section === 'friends' && <LearnWithFriends />}
                    {section === 'forum' && <LearnForum />}
                    {section === 'you' && <YourLearning />}
                </div>
            </ReaderView>
        </>
    )
}
