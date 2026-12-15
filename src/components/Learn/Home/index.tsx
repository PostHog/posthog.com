import React, { useState } from 'react'
import Link from 'components/Link'
import SEO from 'components/seo'
import { SearchInput } from 'components/UI/SearchInput'
import ShelfCover from 'components/Learn/PocketGuides/ShelfCover'
import usePocketGuideCounts from '../../../hooks/usePocketGuideCounts'
import usePostHog from '../../../hooks/usePostHog'
import { PUBLISHED_POCKET_GUIDE_VOLUMES } from '../../../constants/pocketGuides'
import PlaygroundPreview from './PlaygroundPreview'
import PromptLibrary from './PromptLibrary'
import LearnDiscord from './LearnDiscord'
import LearnForum from './LearnForum'
import LearnCreators from './LearnCreators'
import YourLearning from './YourLearning'
import HomeLanding from './HomeLanding'
import VideoLibrary from '../LearnTV/VideoLibrary'
import { LearnLayout, PLACEHOLDER_SECTIONS } from './LearnSidebar'

type PlaceholderSection = keyof typeof PLACEHOLDER_SECTIONS

export type LearnHomeSection =
    | 'home'
    | 'pocket-guides'
    | 'videos'
    | 'prompts'
    | 'playground'
    | 'forum'
    | 'discord'
    | 'creators'
    | 'you'
    | PlaceholderSection

const isPlaceholder = (section: LearnHomeSection): section is PlaceholderSection => section in PLACEHOLDER_SECTIONS

const SECTIONS: Record<Exclude<LearnHomeSection, PlaceholderSection>, { title: string; description: string }> = {
    home: {
        title: 'Home – Learn – PostHog',
        description: 'Find out which PostHog products fit what you’re building, and how to use them.',
    },
    'pocket-guides': {
        title: 'Learn – PostHog',
        description:
            'Guides, videos, agent prompts, and real apps to tinker with. Learn PostHog however works best for you.',
    },
    videos: {
        title: 'Videos – Learn – PostHog',
        description: 'Short videos, one concept each. Grab a tape and press play. Be kind, rewind.',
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
    forum: {
        title: 'Forum – Learn with friends – Learn – PostHog',
        description: 'Forum threads about the pocket guides, and the questions that still wait on a human answer.',
    },
    discord: {
        title: 'Discord – Learn with friends – Learn – PostHog',
        description: 'Live sessions with the PostHog team and other builders on Discord, and where to ask what.',
    },
    creators: {
        title: 'Creators – Learn with friends – Learn – PostHog',
        description: 'Videos about PostHog from builders who make content, picked by the PostHog team.',
    },
    you: {
        title: 'Your learning – Learn – PostHog',
        description: 'Your pocket guide progress and forum questions you can answer.',
    },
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

/** A blank page for a sidebar item: its heading and description, and space for the content to come. */
function Placeholder({ section }: { section: PlaceholderSection }): JSX.Element {
    const { heading, description } = PLACEHOLDER_SECTIONS[section]
    return (
        <section>
            <h1 className="m-0 text-xl font-bold">{heading}</h1>
            <p className="mb-0 mt-1 text-secondary">{description}</p>
        </section>
    )
}

/** The Learn home at `/learn` and its other `/learn/*` sections (see the README): a sidebar, then one section. */
export default function LearnHome({ section }: { section: LearnHomeSection }): JSX.Element {
    const { title, description } = isPlaceholder(section)
        ? {
              title: `${PLACEHOLDER_SECTIONS[section].heading} – Learn – PostHog`,
              description: PLACEHOLDER_SECTIONS[section].description,
          }
        : SECTIONS[section]
    return (
        <>
            <SEO title={title} description={description} image="/images/og/default.png" />
            <LearnLayout>
                {isPlaceholder(section) && <Placeholder section={section} />}
                {section === 'home' && <HomeLanding />}
                {section === 'pocket-guides' && <PocketGuideCollection />}
                {section === 'videos' && <VideoLibrary />}
                {section === 'prompts' && <PromptLibrary />}
                {section === 'playground' && <PlaygroundPreview />}
                {section === 'forum' && <LearnForum />}
                {section === 'discord' && <LearnDiscord />}
                {section === 'creators' && <LearnCreators />}
                {section === 'you' && <YourLearning />}
            </LearnLayout>
        </>
    )
}
