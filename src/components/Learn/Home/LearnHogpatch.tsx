import React, { useState } from 'react'
import {
    IconBolt,
    IconCalendar,
    IconClock,
    IconCoffee,
    IconBook,
    IconLaptop,
    IconPhone,
    IconStore,
} from '@posthog/icons'
import Link from 'components/Link'
import { Accordion } from 'components/RadixUI/Accordion'
import { Gallery, type GalleryItem } from 'components/UI/Gallery'
import hogpatch from '../../../../contents/learn/hogpatch.json'

// The photos live in contents/learn/hogpatch.json: the hero first, then the photos in mosaic order. The copy
// comes from the Hogpatch handbook page (contents/handbook/people/hogpatch.md). Keep the two in step.

type Photo = { src: string; alt: string; position?: 'top' }

const PHOTOS = hogpatch.photos as Photo[]
const [HERO, ...GALLERY] = PHOTOS

// Adds a width to a Cloudinary URL, so the browser loads a photo no bigger than it shows
const sized = (src: string, width: number): string => src.replace('/upload/', `/upload/c_limit,w_${width}/`)

const AMENITIES = [
    {
        Icon: IconClock,
        color: 'text-brand-blue',
        title: '24/7 coworking',
        description: 'Your pass works day and night, weekends included.',
    },
    {
        Icon: IconBolt,
        color: 'text-brand-yellow-darker',
        title: '10 Gbps fiber',
        description: 'The fastest wifi in the neighborhood.',
    },
    {
        Icon: IconLaptop,
        color: 'text-brand-purple',
        title: 'Desks and monitors',
        description: 'Room to focus without distraction.',
    },
    {
        Icon: IconPhone,
        color: 'text-brand-green-darker',
        title: 'Phone booths',
        description: 'For user interviews, investor meetings, and quick calls.',
    },
    {
        Icon: IconCalendar,
        color: 'text-red',
        title: 'Events space',
        description: 'Talks, roundtables, and meetups for founders and builders.',
    },
    {
        Icon: IconCoffee,
        color: 'text-brand-tangerine',
        title: 'Snacks and coffee',
        description: 'Endless caffeine on tap.',
    },
    {
        Icon: IconStore,
        color: 'text-brand-violet',
        title: 'Limited edition merch',
        description: 'Free PostHog gear you won’t find anywhere else.',
    },
    {
        Icon: IconBook,
        color: 'text-brand-teal',
        title: 'Lounge',
        description: 'Armchairs and common areas to hang out or chat.',
    },
]

const STEPS = [
    {
        title: 'Get the invite',
        description: 'Sign up for our Bookface deal and apply. We’ll handpick a few companies once the batch starts.',
    },
    {
        title: 'Add your pass',
        description: 'We will send you and your cofounders a digital pass.',
    },
    {
        title: 'Come in anytime',
        description: 'Scan your pass at the door. The space is open 24 hours, 7 days a week.',
    },
    {
        title: 'Stay for a while',
        description: 'Your pass covers you through demo day.',
    },
]

const QUESTIONS = [
    {
        question: 'Are there events?',
        answer: 'Every few weeks we host something in the space, usually for founders. Join in, or keep working – we’ll do our best not to break your focus.',
    },
    {
        question: 'Are you trying to sell me PostHog?',
        answer: 'Not at all. Hogpatch is a perk for select YC founders who already know us through the Bookface deal. We went through YC too, and we wanted a space that takes some of the stress out of a batch. Think of it as a home base in Dogpatch, not a sales funnel.',
    },
    {
        question: 'Can I bring visitors?',
        answer: 'Yes, bring customers, investors, or anyone else you need to meet. The space is for working, so please don’t bring friends or uninvited YC founders.',
    },
    {
        question: 'Who can help me while I’m there?',
        answer: 'Our product engineers drop by now and then. They enjoy chatting with founders, and they’re happy to give product feedback or help set up your dashboards before demo day. Our office manager keeps things running 9am–5pm, Monday to Friday. Details are in your welcome email.',
    },
    {
        question: 'Do I need to book a desk or phone booth?',
        answer: 'Not formally, as reservations are an honor system. Grab a spot when you arrive.',
    },
]

function Photo({
    photo,
    width,
    className = '',
    eager = false,
}: {
    photo: Photo
    width: number
    className?: string
    eager?: boolean
}): JSX.Element {
    return (
        <img
            src={sized(photo.src, width)}
            srcSet={`${sized(photo.src, width)} 1x, ${sized(photo.src, width * 2)} 2x`}
            alt={photo.alt}
            loading={eager ? 'eager' : 'lazy'}
            className={`block size-full rounded-md object-cover ${
                photo.position === 'top' ? 'object-top' : ''
            } ${className}`}
        />
    )
}

// Gallery draws the thumbnails, and any photo opens its lightbox, where the arrows go through every photo. These
// classes make its grid a mosaic of 4 columns from @2xl, where the first photo spans 2 columns and 2 rows, with 4
// small photos beside it. Narrower, it shows full width above 2 columns of small photos. Gallery renders a group
// div of figures inside its outer div, which the selectors rely on.
const MOSAIC =
    '@2xl/gallery:[&>div]:grid-cols-4 [&>div>figure:first-child]:col-span-full @2xl/gallery:[&>div>figure:first-child]:col-span-2 @2xl/gallery:[&>div>figure:first-child]:row-span-2 @2xl/gallery:[&>div>figure:first-child]:self-stretch @2xl/gallery:[&>div>figure:first-child>button]:h-full'
// Until a reader clicks See all, only the first 5 photos show. The lightbox still goes through all of them.
const COLLAPSED = '[&>div>figure:nth-child(n+6)]:hidden'
const VISIBLE_PHOTOS = 5

// The hero comes last, so the lightbox has every photo without the mosaic repeating the hero
const GALLERY_PHOTOS = [...GALLERY, HERO].filter(Boolean)
const GALLERY_ITEMS: GalleryItem[] = GALLERY_PHOTOS.map((photo) => ({
    imageLight: sized(photo.src, 1600),
    alt: photo.alt,
}))

function Thumbnail({ item }: { item: GalleryItem }): JSX.Element {
    const index = GALLERY_ITEMS.indexOf(item)
    const photo = GALLERY_PHOTOS[index]
    const isFirst = index === 0
    const width = isFirst ? 800 : 480
    return (
        <img
            src={sized(photo.src, width)}
            srcSet={`${sized(photo.src, width)} 1x, ${sized(photo.src, width * 2)} 2x`}
            alt=""
            loading="lazy"
            className={`block w-full rounded-md object-cover ${
                isFirst ? 'aspect-[4/3] @2xl/gallery:aspect-auto @2xl/gallery:h-full' : 'aspect-[4/3]'
            } ${photo.position === 'top' ? 'object-top' : ''}`}
        />
    )
}

function Photos(): JSX.Element {
    const [showAll, setShowAll] = useState(false)
    return (
        <section>
            <div className="flex items-baseline justify-between gap-4">
                <h2 className="m-0 text-xl font-bold">Inside Hogpatch</h2>
                {GALLERY_ITEMS.length > VISIBLE_PHOTOS && (
                    <button
                        type="button"
                        onClick={() => {
                            if (!showAll)
                                window.posthog?.capture('learn_community_action', {
                                    action: 'hogpatch_photos_expanded',
                                })
                            setShowAll((value) => !value)
                        }}
                        aria-expanded={showAll}
                        className="shrink-0 text-sm font-semibold text-secondary hover:text-primary hover:underline"
                    >
                        {showAll ? 'Show fewer photos' : `See all ${GALLERY_ITEMS.length} photos`}
                    </button>
                )}
            </div>
            <Gallery
                items={GALLERY_ITEMS}
                label="Inside Hogpatch"
                columns={3}
                frame={false}
                renderThumbnail={(item) => <Thumbnail item={item} />}
                className={`mt-3 ${MOSAIC} ${showAll ? '' : COLLAPSED}`}
            />
        </section>
    )
}

/** The Hogpatch page at `/hogpatch` (`src/pages/hogpatch.tsx`): a split hero, a photo mosaic, what's inside, how it works, and questions. */
export default function LearnHogpatch(): JSX.Element {
    return (
        <div className="flex flex-col gap-14">
            <section className="grid items-center gap-7 @2xl:grid-cols-[5fr_6fr]">
                <div>
                    <p className="m-0 text-xs font-bold uppercase tracking-wide text-red">Dogpatch, San Francisco</p>
                    <h1 className="m-0 mt-3 text-3xl font-bold leading-tight">
                        A home base for YC founders and events
                    </h1>
                    <p className="mb-0 mt-3 text-secondary">
                        <Link to="/handbook/people/hogpatch" className="text-primary underline">
                            Hogpatch
                        </Link>{' '}
                        is a lofty, light-filled co-working and event space for builders. It’s free, invite-only to YC
                        founders, and open 24/7.
                    </p>
                </div>
                {HERO && (
                    <div className="aspect-video">
                        <Photo photo={HERO} width={720} eager />
                    </div>
                )}
            </section>

            <Photos />

            <section>
                <h2 className="m-0 text-xl font-bold">What’s inside</h2>
                <ul className="m-0 mt-3 grid list-none grid-cols-1 gap-x-8 p-0 @2xl:grid-cols-2">
                    {AMENITIES.map(({ Icon, color, title, description }) => (
                        <li key={title} className="flex gap-3 border-t border-primary py-3.5">
                            <Icon className={`mt-0.5 size-5 shrink-0 ${color}`} aria-hidden />
                            <div>
                                <p className="m-0 font-bold">{title}</p>
                                <p className="m-0 text-sm text-secondary">{description}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            </section>

            <section>
                <h2 className="m-0 text-xl font-bold">How it works</h2>
                <ol className="m-0 mt-5 grid list-none grid-cols-1 gap-6 p-0 @lg:grid-cols-2 @3xl:grid-cols-4 @3xl:gap-4">
                    {STEPS.map(({ title, description }, index) => (
                        <li key={title}>
                            <div className="flex items-center gap-2">
                                <span
                                    aria-hidden="true"
                                    className="flex size-7 shrink-0 items-center justify-center rounded-full bg-red text-sm font-bold text-white"
                                >
                                    {index + 1}
                                </span>
                                {index < STEPS.length - 1 && (
                                    <span aria-hidden="true" className="hidden h-px flex-1 bg-border @3xl:block" />
                                )}
                            </div>
                            <p className="m-0 mt-2.5 font-bold">{title}</p>
                            <p className="m-0 mt-1 text-sm text-secondary">{description}</p>
                        </li>
                    ))}
                </ol>
            </section>

            <section>
                <h2 className="m-0 text-xl font-bold">FAQ</h2>
                <Accordion
                    className="mt-3 rounded-md border border-primary bg-primary px-4"
                    defaultValue="item-0"
                    triggerClassName="font-bold"
                    contentClassName="text-secondary"
                    items={QUESTIONS.map(({ question, answer }) => ({ trigger: question, content: <p>{answer}</p> }))}
                />
            </section>
        </div>
    )
}
