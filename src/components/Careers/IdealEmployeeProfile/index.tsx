import React, { useState } from 'react'
import {
    IconBell,
    IconChat,
    IconCheck,
    IconGear,
    IconGridMasonry,
    IconHeartFilled,
    IconPeople,
    IconSparkles,
    IconX,
} from '@posthog/icons'
import { Logo } from '@posthog/brand/logo'
import { graphql, useStaticQuery } from 'gatsby'
import { getImage } from 'gatsby-plugin-image'
import { Card } from 'components/UI/Card'
import { Carousel } from 'components/UI/Carousel'
import { Emphasis } from 'components/UI/Emphasis'
import type { EmphasisColor } from 'components/UI/Emphasis'
import { Chip } from 'components/UI/Chip'
import type { ChipColor } from 'components/UI/Chip'
import { FloatingButton } from 'components/UI/FloatingButton'
import { cn } from '../../../utils'
import { SwipeDeck } from '../SwipeDeck'
import { PersonPreview, TeamPreview } from '../ProfilePreviews'
import daddAi from 'hoggies/dadd-ai-2.png'
import deskWizard from 'hoggies/desk-wizard.png'
import construction from 'hoggies/construction-1.png'

type StoryPerson = {
    firstName: string
    lastName: string
    squeakId: number
    companyRole?: string
    location?: string
    country?: string
    color?: string
    avatar?: { formats?: { thumbnail?: { url: string } } }
}

type StoryTeam = {
    name: string
    slug: string
    tagline?: string
    miniCrest: Parameters<typeof getImage>[0]
    crest?: { data?: { attributes?: { url: string } } }
}

const useStoryReferences = (): { people: StoryPerson[]; teams: StoryTeam[] } => {
    const { people, teams } = useStaticQuery(graphql`
        {
            people: allSqueakProfile(filter: { firstName: { in: ["Joe", "Thomas", "Cameron"] } }) {
                nodes {
                    firstName
                    lastName
                    squeakId
                    companyRole
                    location
                    country
                    color
                    avatar {
                        formats {
                            thumbnail {
                                url
                            }
                        }
                    }
                }
            }
            teams: allSqueakTeam(filter: { slug: { eq: "developer-marketing" } }) {
                nodes {
                    name
                    slug
                    tagline
                    miniCrest {
                        gatsbyImageData(width: 40, height: 40)
                    }
                    crest {
                        data {
                            attributes {
                                url
                            }
                        }
                    }
                }
            }
        }
    `)
    return { people: people.nodes, teams: teams.nodes }
}

const PersonChip = ({ name, color }: { name: string; color: ChipColor }) => {
    const person = useStoryReferences().people.find(
        ({ firstName, lastName }) => `${firstName} ${lastName}`.toLowerCase() === name.toLowerCase()
    )
    if (!person) return <>{name}</>
    const avatar = person.avatar?.formats?.thumbnail?.url
    return (
        <Chip
            size="inline"
            color={color}
            appearance="soft"
            className="[&>img]:bg-white"
            to={`/community/profiles/${person.squeakId}`}
            newWindow
            image={avatar}
            preview={
                <PersonPreview
                    name={name}
                    avatar={avatar}
                    role={person.companyRole}
                    location={person.location}
                    country={person.country}
                    color={person.color}
                />
            }
        >
            {name}
        </Chip>
    )
}

const TeamChip = ({ slug, color }: { slug: string; color: ChipColor }) => {
    const team = useStoryReferences().teams.find((node) => node.slug === slug)
    if (!team) return <>{slug}</>
    const crest = team.crest?.data?.attributes?.url
    return (
        <Chip
            size="inline"
            color={color}
            appearance="soft"
            className="[&>img]:bg-white"
            to={`/teams/${team.slug}`}
            newWindow
            image={getImage(team.miniCrest)?.images.fallback?.src}
            preview={<TeamPreview name={team.name} crest={crest} tagline={team.tagline} />}
        >
            {team.name} Team
        </Chip>
    )
}

type Profile = {
    article?: string
    subject: string
    color: EmphasisColor
    name: string
    tags: string[]
    hog: string
    hogPosition: React.CSSProperties
    background: string
    description: string
    story: React.ReactNode
}

const profiles: Profile[] = [
    {
        article: 'A',
        subject: 'weirdo',
        color: 'tangerine',
        name: 'Weirdo',
        tags: ['San Francisco', 'Looking to spice things up'],
        hog: daddAi,
        hogPosition: { width: '217%', left: '-83%', top: '-18%' },
        background: 'bg-[#991631]',
        description:
            "We're here to take a small(ish) company to IPO, and beyond. We will only get there if we think differently to everyone else. We're not a fit if you want a predictable career.",
        story: (
            <>
                <PersonChip name="Joe Black" color="tangerine" /> worked as a clown, a morgue cleaner, and a chainsaw
                salesman before joining the <TeamChip slug="developer-marketing" color="tangerine" />, which he now
                leads.
            </>
        ),
    },
    {
        article: 'An',
        subject: 'individual contributor',
        color: 'teal',
        name: 'Individual contributor',
        tags: ['London', 'No direct reports'],
        hog: deskWizard,
        hogPosition: { width: '260%', left: '-48%', top: '-4%' },
        background: 'bg-brand-teal-darker',
        description:
            "We think it's more important to hire exceptional people, then give them autonomy and plenty of context. We're not a fit if management responsibility is what motivates you.",
        story: (
            <>
                <PersonChip name="Thomas Obermüller" color="teal" /> was CTO for his previous company of 120 people
                before joining PostHog as a software engineer on the product analytics team, which he – surprise! – went
                on to lead.
            </>
        ),
    },
    {
        subject: 'Low-ego',
        color: 'violet',
        name: 'Low ego',
        tags: ['Remote', 'Happy to do the dishes'],
        hog: construction,
        hogPosition: { width: '210%', left: '-55%', top: '-10%' },
        background: 'bg-brand-violet-darker',
        description:
            "Fast, scrappy people thrive here. We're informal, we use clear language and get a broad variety of work done fast. We're not a fit if you want process.",
        story: (
            <>
                <PersonChip name="Cameron DeLeone" color="violet" /> worked for an $11 billion startup, then was Vice
                President of a poultry farm before joining PostHog as a CSM.
            </>
        ),
    },
]

const ProfileCard = ({ profile }: { profile: Profile }) => (
    <div
        className={cn('absolute inset-0 select-none overflow-hidden rounded-2xl', profile.background)}
        aria-hidden="true"
    >
        <img
            src={profile.hog}
            alt=""
            draggable={false}
            className="pointer-events-none absolute max-w-none"
            style={profile.hogPosition}
        />
        <div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-b from-black/0 to-black/60" />
        <div className="absolute inset-x-3 bottom-[4.5rem] text-white">
            <p className="m-0 flex items-center gap-1.5 font-rounded text-xl font-semibold leading-tight">
                {profile.name}
                <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-brand-blue">
                    <IconCheck className="size-3" />
                </span>
            </p>
            <p className="m-0 mt-1.5 flex flex-wrap gap-1">
                {profile.tags.map((tag) => (
                    <span
                        key={tag}
                        className="rounded-full bg-black/60 px-1.5 py-1 text-[9px] font-medium leading-none"
                    >
                        {tag}
                    </span>
                ))}
            </p>
        </div>
    </div>
)

const Phone = ({ active, onActiveChange }: { active: number; onActiveChange: (index: number) => void }) => {
    return (
        <div className="relative mx-auto w-[17rem] rotate-6 overflow-hidden rounded-[2.75rem] border-[3px] border-[#373634] bg-white p-2.5 pb-4 text-black dark:bg-[#151515] dark:text-white shadow-[0_6px_13px_rgb(0_0_0/0.25),inset_0_0_0_1px_#b5b5b5] @3xl:w-72">
            <div className="flex items-center justify-between px-4 pt-1 text-[11px] font-semibold">
                <span>09:47</span>
                <span className="h-5 w-20 rounded-full bg-black" />
                <span className="flex items-end gap-[2px]" aria-hidden="true">
                    {[4, 6, 8, 10].map((height) => (
                        <span key={height} className="w-[3px] rounded-sm bg-current" style={{ height }} />
                    ))}
                </span>
            </div>
            <div className="flex items-center justify-between px-2 py-3">
                <Logo className="h-5 w-auto dark:hidden" />
                <Logo variant="mono" className="hidden h-5 w-auto dark:block" />
                <span className="flex gap-2 opacity-60">
                    <IconBell className="size-4" />
                    <IconGear className="size-4" />
                </span>
            </div>
            <SwipeDeck
                count={profiles.length}
                active={active}
                onActiveChange={onActiveChange}
                renderCard={(index) => <ProfileCard profile={profiles[index]} />}
                className="aspect-[221/348]"
            >
                {(fly) => (
                    <>
                        <FloatingButton
                            type="button"
                            aria-label="Next profile"
                            onClick={() => fly(-1)}
                            icon={<IconX />}
                            className="absolute bottom-3 left-3 text-white dark:text-white"
                        />
                        <FloatingButton
                            type="button"
                            aria-label="Previous profile"
                            onClick={() => fly(1)}
                            icon={<IconHeartFilled />}
                            className="absolute bottom-3 right-3 text-white dark:text-white"
                        />
                    </>
                )}
            </SwipeDeck>
            <div
                className="mx-1 mt-4 flex items-center justify-between border-t border-black/15 px-4 pt-3 text-black/50 dark:border-white/15 dark:text-white/50"
                aria-hidden="true"
            >
                <Logo layout="logomark" className="h-4 w-auto dark:hidden" />
                <Logo layout="logomark" variant="mono" className="hidden h-4 w-auto dark:block" />
                <IconGridMasonry className="size-5" />
                <IconSparkles className="size-5" />
                <IconChat className="size-5" />
                <IconPeople className="size-5" />
            </div>
        </div>
    )
}

const IdealEmployeeProfile: React.FC = () => {
    const [active, setActive] = useState(0)

    return (
        <section id="iep" className="not-prose @container">
            <div className="grid items-center gap-y-12 @3xl:grid-cols-[minmax(0,50rem)_auto]">
                <div>
                    <h2 className="m-0 text-4xl font-bold leading-tight">Our ideal employee is...</h2>
                    <p className="mb-0 mt-3 text-base text-secondary">
                        TL;DR we don't hire middle management.
                        <br />
                        If that's what you're looking for, swipe left.
                    </p>
                    <Carousel
                        label="Ideal employee profile"
                        arrows
                        dots={false}
                        index={active}
                        onActiveIndexChange={setActive}
                        peek="both"
                        peekWidth="clamp(1rem, 25% - 4rem, 7rem)"
                        className="mt-8"
                    >
                        {profiles.map(({ article, subject, color, description, story }) => (
                            <Card.Root key={subject} appearance="glass" padding="lg" className="h-full">
                                <h3 className="m-0 text-lg font-bold">
                                    {article && `${article} `}
                                    <Emphasis color={color}>{subject}</Emphasis>
                                </h3>
                                <p className="m-0 text-base">{description}</p>
                                <div className="border-l-3 border-primary pl-4 dark:border-[rgb(var(--text-primary)/0.3)] text-[15px] text-secondary">
                                    {story}
                                </div>
                            </Card.Root>
                        ))}
                    </Carousel>
                </div>
                <div className="py-6">
                    <Phone active={active} onActiveChange={setActive} />
                </div>
            </div>
        </section>
    )
}

export default IdealEmployeeProfile
