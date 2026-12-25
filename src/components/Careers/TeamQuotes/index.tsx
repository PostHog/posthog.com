import React, { useState } from 'react'
import { graphql, useStaticQuery } from 'gatsby'
import { IconChevronLeft, IconChevronRight } from '@posthog/icons'
import { FloatingButton } from 'components/UI/FloatingButton'
import { cn } from '../../../utils'
import { Avatar } from 'components/UI/Avatar'
import { Carousel } from 'components/UI/Carousel'
import { SwipeDeck } from '../SwipeDeck'
import { PersonPreview, PreviewLink, TeamPreview } from '../ProfilePreviews'

const dylanAnnaPhoto =
    'https://res.cloudinary.com/dmukukwp6/image/upload/c_limit,w_1200,q_auto,f_auto/dylan_anna_ac2f929527.jpg'
const ianPhoto = 'https://res.cloudinary.com/dmukukwp6/image/upload/c_limit,w_1200,q_auto,f_auto/ian_9219226d7e.jpg'
const lottiePhoto =
    'https://res.cloudinary.com/dmukukwp6/image/upload/c_limit,w_1200,q_auto,f_auto/lottie_5b2c76b7be.jpg'
const charlesPhoto =
    'https://res.cloudinary.com/dmukukwp6/image/upload/c_limit,w_1200,q_auto,f_auto/charles_0a95e35806.jpg'
const andyPhoto = 'https://res.cloudinary.com/dmukukwp6/image/upload/c_limit,w_1200,q_auto,f_auto/andy_5102ff2fbf.jpg'
const brittanyPhoto =
    'https://res.cloudinary.com/dmukukwp6/image/upload/c_limit,w_1200,q_auto,f_auto/brittany_7d0d702964.jpg'
const manoelPhoto =
    'https://res.cloudinary.com/dmukukwp6/image/upload/c_limit,w_1200,q_auto,f_auto/manoel_b459ac6bfc.jpg'
const raduPhoto = 'https://res.cloudinary.com/dmukukwp6/image/upload/c_limit,w_1200,q_auto,f_auto/radu_20d6a1cd69.jpg'
const cleoPhoto = 'https://res.cloudinary.com/dmukukwp6/image/upload/c_limit,w_1200,q_auto,f_auto/cleo_938a7c5a82.jpg'

type PhotoTag = { name: string; x: number; y: number }

type TeamQuote = { name: string; squeakId: number; photo: string; tags: PhotoTag[]; quote?: string }

type QuoteProfile = {
    firstName: string
    lastName: string
    squeakId: number
    companyRole?: string
    location?: string
    country?: string
    color?: string
    avatar?: { formats?: { thumbnail?: { url: string } } }
    teams?: { data?: { attributes: { name: string; slug: string } }[] }
    quotes?: { quote: string }[]
}

type QuoteTeam = { name: string; slug: string; tagline?: string; crest?: { data?: { attributes?: { url: string } } } }

const teamQuotes: TeamQuote[] = [
    {
        name: 'Dylan Martin',
        squeakId: 30455,
        photo: dylanAnnaPhoto,
        tags: [
            { name: 'Dylan Martin', x: 43, y: 52 },
            { name: 'Anna Szell', x: 70, y: 56 },
        ],
        quote: "At PostHog I'm given the trust to work on things that I think matter for the business and our customers. There are no politics, no micromanaging, and pretty extreme amounts of autonomy for every employee. I've never worked at a company that can ship so well and so fast. The people here are of incredible caliber, and management just gets out of the way (while also being helpful) so everyone can just do their job in the best way possible. Basically everything you hate about your job is the exact opposite here at PostHog. It's the weirdest, coolest place I've ever worked.",
    },
    { name: 'Ian Vanagas', squeakId: 29296, photo: ianPhoto, tags: [{ name: 'Ian Vanagas', x: 50, y: 60 }] },
    { name: 'Lottie Coxon', squeakId: 27881, photo: lottiePhoto, tags: [{ name: 'Lottie Coxon', x: 51, y: 39 }] },
    { name: 'Charles Cook', squeakId: 28625, photo: charlesPhoto, tags: [{ name: 'Charles Cook', x: 46, y: 42 }] },
    {
        name: 'Andy Vandervell',
        squeakId: 30208,
        photo: andyPhoto,
        tags: [{ name: 'Andy Vandervell', x: 62, y: 55 }],
        quote: "It's not an exaggeration to say working at PostHog is the most fun and rewarding job I've ever had.",
    },
    {
        name: 'Brittany Joiner',
        squeakId: 47334,
        photo: brittanyPhoto,
        tags: [{ name: 'Brittany Joiner', x: 69, y: 40 }],
        quote: "I've done more in my first three months at PostHog than my first year at any other company because there's no politicking or campaigning or playing business, you just do the thing and make it happen.",
    },
    {
        name: 'Manoel Neto',
        squeakId: 30206,
        photo: manoelPhoto,
        tags: [{ name: 'Manoel Neto', x: 61, y: 31 }],
        quote: "Turns out, having real ownership and agency beats any traditional 9-to-5. Who would've thought that trusting people to do their thing actually works? 3 years in, and somehow I'm still as excited as I was on day one.",
    },
    {
        name: 'Radu Raicea',
        squeakId: 34711,
        photo: raduPhoto,
        tags: [{ name: 'Radu Raicea', x: 14, y: 44 }],
        quote: "My biggest surprise working here is that we really do operate like we say we do in our public handbook, and when we don't, we make a handbook PR to update it!",
    },
    {
        name: 'Cleo Lant',
        squeakId: 36864,
        photo: cleoPhoto,
        tags: [{ name: 'Cleo Lant', x: 21, y: 29 }],
        quote: "I've learned more in one year at PostHog than I would have in ten years working somewhere safe and boring. It's like being on an olympic team. Everyone is at the top of their game and intrinsically motivated to get the gold. The only thing that saves me from imposter syndrome is that everyone who works here seems to have it too.",
    },
]

const PHOTO_ANGLES = [-1.5, 2.5, -3.5, 1, -2.5, 2, -1, 3, -2]

const useQuoteReferences = (): { profiles: QuoteProfile[]; teams: QuoteTeam[] } => {
    const { profiles, teams } = useStaticQuery(graphql`
        {
            profiles: allSqueakProfile(
                filter: { squeakId: { in: [30455, 29296, 27881, 28625, 30208, 47334, 30206, 34711, 36864] } }
            ) {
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
                    teams {
                        data {
                            attributes {
                                name
                                slug
                            }
                        }
                    }
                    quotes {
                        quote
                    }
                }
            }
            teams: allSqueakTeam(
                filter: {
                    slug: {
                        in: [
                            "self-driving"
                            "editorial"
                            "graphics"
                            "blitzscale"
                            "youtube"
                            "builder-relations"
                            "client-libraries"
                            "ai-observability"
                            "developer-marketing"
                        ]
                    }
                }
            ) {
                nodes {
                    name
                    slug
                    tagline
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
    return { profiles: profiles.nodes, teams: teams.nodes }
}

const Photo = ({ index }: { index: number }) => {
    const { photo, tags } = teamQuotes[index]
    return (
        <div className="absolute inset-0 select-none" style={{ transform: `rotate(${PHOTO_ANGLES[index]}deg)` }}>
            <img
                src={photo}
                alt=""
                loading="lazy"
                draggable={false}
                className="pointer-events-none size-full object-cover shadow-xl"
            />
            {tags.map(({ name, x, y }) => (
                <span
                    key={name}
                    className="absolute -translate-x-1/2 whitespace-nowrap rounded-md bg-black/70 px-2 py-1 text-xs font-semibold text-white"
                    style={{ left: `${x}%`, top: `${y}%` }}
                >
                    {name}
                </span>
            ))}
        </div>
    )
}

const QuoteSlide = ({
    name,
    quote,
    profile,
    team,
}: {
    name: string
    quote?: string
    profile?: QuoteProfile
    team?: QuoteTeam
}) => {
    const text = quote ?? profile?.quotes?.[0]?.quote ?? ''
    const avatar = profile?.avatar?.formats?.thumbnail?.url
    const initials = name
        .split(' ')
        .map((part) => part[0])
        .join('')
    const profileUrl = profile && `/community/profiles/${profile.squeakId}`
    const personPreview = (
        <PersonPreview
            name={name}
            avatar={avatar}
            role={profile?.companyRole}
            location={profile?.location}
            country={profile?.country}
            color={profile?.color}
        />
    )
    return (
        <div>
            <div className="flex items-center gap-3">
                {profileUrl && (
                    <PreviewLink to={profileUrl} preview={personPreview} tabIndex={-1} className="shrink-0">
                        <Avatar size="lg" className="m-0.5" src={avatar} alt="" fallback={initials} />
                    </PreviewLink>
                )}
                <div className="min-w-0">
                    <h3 className="m-0 text-lg font-semibold">
                        {profileUrl ? (
                            <PreviewLink
                                to={profileUrl}
                                preview={personPreview}
                                className="text-primary hover:underline"
                            >
                                {name}
                            </PreviewLink>
                        ) : (
                            name
                        )}
                    </h3>
                    <p className="m-0 text-sm text-secondary">
                        {profile?.companyRole}
                        {team && (
                            <>
                                <span className="mx-2">•</span>
                                <PreviewLink
                                    to={`/teams/${team.slug}`}
                                    preview={
                                        <TeamPreview
                                            name={team.name}
                                            tagline={team.tagline}
                                            crest={team.crest?.data?.attributes?.url}
                                        />
                                    }
                                    className="text-secondary underline"
                                >
                                    {team.name} Team
                                </PreviewLink>
                            </>
                        )}
                    </p>
                </div>
            </div>
            <p className="m-0 mt-4 text-base leading-relaxed" dangerouslySetInnerHTML={{ __html: `“${text}”` }} />
        </div>
    )
}

const TeamQuotes: React.FC = () => {
    const [active, setActive] = useState(0)
    const { profiles, teams } = useQuoteReferences()

    return (
        <section id="team-quotes" className="not-prose @container">
            <div className="grid items-center gap-x-10 gap-y-12 @3xl:grid-cols-[minmax(0,34rem)_1fr]">
                <div>
                    <h2 className="m-0 text-4xl font-bold leading-tight">
                        Things our employees actually said about us
                    </h2>
                    <p className="mb-0 mt-3 text-base text-secondary">(We do pay them, but didn't pay them to this.)</p>
                    <Carousel
                        label="Employee quotes"
                        dots={false}
                        index={active}
                        onActiveIndexChange={setActive}
                        className="mt-8"
                    >
                        {teamQuotes.map(({ name, squeakId, quote }) => {
                            const profile = profiles.find((profile) => profile.squeakId === squeakId)
                            const slug = profile?.teams?.data?.[0]?.attributes.slug
                            return (
                                <QuoteSlide
                                    key={name}
                                    name={name}
                                    quote={quote}
                                    profile={profile}
                                    team={teams.find((team) => team.slug === slug)}
                                />
                            )
                        })}
                    </Carousel>
                </div>
                <SwipeDeck
                    count={teamQuotes.length}
                    active={active}
                    onActiveChange={setActive}
                    renderCard={(index) => <Photo index={index} />}
                    stack
                    className="mx-auto aspect-[3/2] w-[85%]"
                >
                    {(fly) =>
                        ([1, -1] as const).map((direction) => (
                            <FloatingButton
                                key={direction}
                                type="button"
                                aria-label={direction > 0 ? 'Previous quote' : 'Next quote'}
                                onClick={() => fly(direction)}
                                icon={direction > 0 ? <IconChevronLeft /> : <IconChevronRight />}
                                className={cn(
                                    'absolute top-1/2 z-10 -translate-y-1/2 backdrop-filter-none',
                                    direction > 0 ? '-left-12' : '-right-12'
                                )}
                            />
                        ))
                    }
                </SwipeDeck>
            </div>
        </section>
    )
}

export default TeamQuotes
