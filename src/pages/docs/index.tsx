import React from 'react'
import { SEO } from 'components/seo'
import Link from 'components/Link'
import * as Icons from '@posthog/icons'
import HoggieImage from 'components/HoggieImage'
import hedgehogToilet2Png from 'hoggies/toilet-2.png'
import ReaderView from 'components/ReaderView'
import OSButton from 'components/OSButton'
import { AppsList } from 'components/Docs/AppsList'
import Book, { BookShelf } from 'components/Learn/PocketGuides/Book'
import usePocketGuideCounts from '../../hooks/usePocketGuideCounts'
import { PUBLISHED_POCKET_GUIDE_VOLUMES } from '../../constants/pocketGuides'
import { TWIG_URL } from '../../constants'
import usePostHog from '../../hooks/usePostHog'
import { useApp } from '../../context/App'

/** A surface on the page ground, after `FeaturePanel` on `/desktop`. Colour lives in the icons only. */
const Panel = ({
    eyebrow,
    description,
    children,
}: {
    eyebrow?: string
    description?: string
    children: React.ReactNode
}): JSX.Element => (
    <section className="@container flex h-full flex-col rounded border border-primary bg-primary p-4 @xl:p-5">
        {eyebrow && (
            <h2
                className={`m-0 text-sm font-bold uppercase tracking-wide text-primary ${
                    description ? 'mb-1' : 'mb-3'
                }`}
            >
                {eyebrow}
            </h2>
        )}
        {description && <p className="m-0 mb-3 text-sm leading-snug text-secondary">{description}</p>}
        {children}
    </section>
)

/** An icon link, the size and weight the product pages use for their icon rows. */
const IconLink = ({
    to,
    color,
    icon,
    children,
}: {
    to: string
    color: string
    icon: string
    children: React.ReactNode
}) => {
    const Icon = (Icons[icon as keyof typeof Icons] as any) || Icons.IconBook
    return (
        <Link
            to={to}
            externalNoIcon={to.startsWith('http')}
            className="flex items-start gap-2 text-sm font-medium text-primary hover:underline"
        >
            <Icon className={`mt-0.5 size-4 shrink-0 text-${color}`} />
            <span className="leading-snug">{children}</span>
        </Link>
    )
}

// Quick-start entry cards for the docs hub
const pathCards = [
    {
        name: 'Install PostHog',
        description: 'Send your first event in minutes.',
        url: '/docs/getting-started/install',
        icon: 'IconRocket',
        color: 'salmon',
    },
    {
        name: 'Understand self-driving',
        description: 'How your product learns to drive itself.',
        url: '/docs/self-driving',
        icon: 'IconStack',
        color: 'red',
    },
    {
        name: 'Try PostHog interactively',
        description: 'Build an event and see what PostHog captures.',
        url: TWIG_URL,
        icon: 'IconPlay',
        color: 'orange',
    },
]

// The surfaces you can use PostHog from
const surfaces = [
    {
        name: 'Web',
        url: '/docs/self-driving/web',
        icon: 'IconLaptop',
        color: 'blue',
        description: 'The PostHog you know and love, in your browser.',
    },
    {
        name: 'Slack',
        url: '/docs/slack',
        icon: 'IconMessage',
        color: 'salmon',
        description: 'Ask questions and ship work from a shared channel.',
    },
    {
        name: 'MCP',
        url: '/docs/model-context-protocol',
        icon: 'IconMagic',
        color: 'purple',
        description: 'Bring PostHog into Claude Code, Codex, Grok Build, and more.',
    },
    {
        name: 'CLI',
        url: '/docs/cli',
        icon: 'IconTerminal',
        color: 'green',
        description: 'Query your data and ship work from your terminal.',
    },
]
const sdkSections = [
    {
        name: 'SDKs',
        url: '/docs/libraries',
        icon: 'IconBox',
        color: 'blue',
    },
    {
        name: 'Frameworks',
        url: '/docs/frameworks',
        icon: 'IconBrackets',
        color: 'purple',
    },
    {
        name: 'Services',
        url: '/docs/services',
        icon: 'IconPlug',
        color: 'green',
    },
]

export const DocsIndex = () => {
    const posthog = usePostHog()
    const { openSearch } = useApp()
    const guideCounts = usePocketGuideCounts()
    // Reading order: Vol. 1 at the top of the shelf, the way a series is shelved.
    const volumes = [...PUBLISHED_POCKET_GUIDE_VOLUMES].sort((a, b) => a.volume - b.volume)

    // ReaderView is the shell every other docs page uses – see `src/templates/Handbook.tsx`.
    return (
        <ReaderView
            title="PostHog Docs"
            hideTitle
            hideLeftSidebar
            hideRightSidebar
            hideMarkdownActions
            showQuestions={false}
        >
            <SEO title="PostHog Docs" />
            {/* not-prose: ReaderView wraps children in prose, which would restyle every link here. */}
            <div className="@container/docs not-prose pb-12">
                {/* No divider: the panels below already read as a separate band. */}
                <header>
                    <div className="pb-6">
                        <h1 className="m-0 text-3xl font-bold !leading-tight @xl/docs:text-4xl">PostHog Docs</h1>
                        <div className="mt-3 flex flex-col items-start gap-3 @lg/docs:flex-row @lg/docs:items-center @lg/docs:justify-between">
                            <p className="m-0 max-w-2xl flex-1 text-[15px] leading-relaxed text-secondary @xl/docs:text-base">
                                References for every app and product, and use case guides to help you succeed.
                            </p>
                            <div className="w-full @lg/docs:w-auto @lg/docs:shrink-0">
                                <OSButton
                                    type="button"
                                    variant="secondary"
                                    size="md"
                                    width="full"
                                    icon={<Icons.IconSearch />}
                                    aria-label="Search docs"
                                    onClick={() => openSearch('docs')}
                                >
                                    Search the docs
                                </OSButton>
                            </div>
                        </div>
                    </div>
                </header>

                <div className="mb-4 @3xl/docs:hidden">
                    <Panel>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="min-w-[min(8.5rem,100%)] flex-1">
                                <h2 className="m-0 mb-3 text-sm font-bold uppercase tracking-wide text-primary">
                                    Reading on your phone?
                                </h2>
                                <p className="m-0 text-sm leading-snug text-secondary">
                                    Docs are for robots. Try short pocket guides built for phones.
                                </p>
                            </div>
                            <HoggieImage
                                src={hedgehogToilet2Png}
                                alt="A hedgehog in glasses sitting on a toilet reading on a phone"
                                width={1000}
                                height={1000}
                                loading="lazy"
                                decoding="async"
                                className="w-[96px] shrink-0"
                                imgClassName="block h-auto w-full"
                            />
                        </div>
                        <div className="mt-3">
                            <OSButton
                                asLink
                                to="/learn"
                                variant="primary"
                                size="md"
                                width="full"
                                state={{ newWindow: true }}
                                onClick={() =>
                                    posthog?.capture('pocket_guide_interaction', {
                                        kind: 'mobile_learn_callout_click',
                                        placement: 'docs_index',
                                    })
                                }
                            >
                                Open PostHog Learn
                            </OSButton>
                        </div>
                    </Panel>
                </div>

                <div className="flex flex-col gap-4 @3xl/docs:flex-row @3xl/docs:gap-6">
                    <div className="flex flex-1 flex-col gap-4 @3xl/docs:w-2/3">
                        {/* The tab pattern flattened: grouping stays, nothing hides behind a click. */}
                        <div className="grid grid-cols-1 gap-4 @lg/docs:grid-cols-2">
                            <Panel eyebrow="Get started" description="Install PostHog and send your first event.">
                                <div className="flex flex-col gap-2.5">
                                    {pathCards.map((card) => (
                                        <IconLink key={card.name} to={card.url} color={card.color} icon={card.icon}>
                                            {card.name}
                                            <span className="block text-sm font-normal text-secondary">
                                                {card.description}
                                            </span>
                                        </IconLink>
                                    ))}
                                </div>
                            </Panel>

                            {/* Not products, so `AppsList` misses them – this is their only entry point. */}
                            <Panel eyebrow="Apps" description="Where you use PostHog from.">
                                <div className="grid grid-cols-1 gap-2.5 @xs:grid-cols-2 @lg/docs:grid-cols-1">
                                    {surfaces.map((surface) => (
                                        <IconLink
                                            key={surface.name}
                                            to={surface.url}
                                            color={surface.color}
                                            icon={surface.icon}
                                        >
                                            {surface.name}
                                        </IconLink>
                                    ))}
                                </div>
                            </Panel>
                        </div>

                        <Panel eyebrow="Products" description="What PostHog does – reference docs for every product.">
                            <AppsList />
                            <h3 className="m-0 mb-3 text-sm font-bold uppercase tracking-wide text-primary">
                                Libraries &amp; integrations
                            </h3>
                            <div className="grid grid-cols-1 gap-2.5 @xs:grid-cols-3">
                                {sdkSections.map((section) => (
                                    <IconLink
                                        key={section.url}
                                        to={section.url}
                                        color={section.color}
                                        icon={section.icon}
                                    >
                                        {section.name}
                                    </IconLink>
                                ))}
                            </div>
                        </Panel>
                    </div>

                    {/* The library: the same volumes as /pocket-guides, as compact cards. */}
                    <aside className="@3xl/docs:w-1/3 shrink-0">
                        <Panel
                            eyebrow="Pocket guides"
                            description="Short books, one per product, that teach PostHog one chapter at a time."
                        >
                            <BookShelf>
                                {volumes.map((volume) => (
                                    <Book key={volume.id} volume={volume} count={guideCounts[volume.id] ?? 0} />
                                ))}
                            </BookShelf>
                            <Link
                                to="/learn/pocket-guides"
                                state={{ newWindow: true }}
                                className="mt-4 inline-block text-sm font-semibold text-primary hover:underline"
                                onClick={() =>
                                    posthog?.capture('pocket_guide_interaction', {
                                        kind: 'shelf_link_click',
                                        placement: 'docs_index',
                                    })
                                }
                            >
                                All pocket guides &rarr;
                            </Link>
                        </Panel>
                    </aside>
                </div>
            </div>
        </ReaderView>
    )
}

export default DocsIndex
