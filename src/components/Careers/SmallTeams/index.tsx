import React, { useEffect, useState } from 'react'
import { Emphasis } from 'components/UI/Emphasis'
import { graphql, useStaticQuery } from 'gatsby'
import { GatsbyImage, getImage } from 'gatsby-plugin-image'
import Link from 'components/Link'
import CloudinaryImage from 'components/CloudinaryImage'
import { Card } from 'components/UI/Card'
import { usePageVisible, usePrefersReducedMotion } from 'components/UI/utils'
import { useInView } from 'react-intersection-observer'

const ROW_HEIGHT = 44
const CARD_HEIGHT = 152
const CARD_INSET = 12
const VISIBLE_RADIUS = 3
const MAX_AVATARS = 7
const TICK_MS = 3000
const rowOpacity = [1, 0.6, 0.35, 0.15, 0]

type Profile = {
    id: string
    attributes: { firstName: string; avatar: { data: { attributes: { url: string } } | null } }
}
type Team = {
    id: string
    name: string
    slug: string
    tagline: string | null
    description: string | null
    miniCrest: any
    profiles: { data: Profile[] }
}

const avatarThumbnail = (url?: string) => url?.replace('/upload/', '/upload/w_64,h_64,c_fill,q_auto,f_auto/')

const stripHtml = (html: string) => {
    let text = html
    let previous
    do {
        previous = text
        text = text.replace(/<[^>]*>/g, '')
    } while (text !== previous)
    return text
}

const wrappedOffset = (index: number, active: number, count: number) => {
    const offset = (((index - active) % count) + count) % count
    return offset > count / 2 ? offset - count : offset
}

const rowTop = (offset: number) => {
    if (offset === 0) return -CARD_HEIGHT / 2 + CARD_INSET
    if (offset > 0) return CARD_HEIGHT / 2 + (offset - 1) * ROW_HEIGHT
    return -CARD_HEIGHT / 2 + offset * ROW_HEIGHT
}

const MemberAvatars = ({ profiles }: { profiles: Profile[] }) => {
    if (!profiles.length) return null
    const extra = profiles.length - MAX_AVATARS
    return (
        <div className="flex items-center gap-2">
            <div className="flex -space-x-2">
                {profiles.slice(0, MAX_AVATARS).map(({ id, attributes: { firstName, avatar } }) => (
                    <img
                        key={id}
                        src={avatarThumbnail(avatar?.data?.attributes?.url)}
                        alt={firstName}
                        title={firstName}
                        loading="lazy"
                        className="size-8 rounded-full border-2 border-primary bg-accent object-cover"
                    />
                ))}
            </div>
            <span className="text-sm text-secondary">
                {extra > 0 ? `+${extra} more` : `${profiles.length} ${profiles.length === 1 ? 'member' : 'members'}`}
            </span>
        </div>
    )
}

const TeamWheel = ({ teams }: { teams: Team[] }) => {
    const [active, setActive] = useState(0)
    const [paused, setPaused] = useState(false)
    const [ref, inView] = useInView()
    const pageVisible = usePageVisible()
    const reducedMotion = usePrefersReducedMotion()
    const running = !paused && inView && pageVisible && !reducedMotion

    useEffect(() => {
        setActive(Math.floor(Math.random() * teams.length))
    }, [teams.length])

    useEffect(() => {
        if (!running) return
        const timer = window.setInterval(() => setActive((current) => (current + 1) % teams.length), TICK_MS)
        return () => window.clearInterval(timer)
    }, [running, teams.length])

    return (
        <div
            ref={ref}
            className="not-prose relative overflow-hidden"
            style={{ height: CARD_HEIGHT + ROW_HEIGHT * VISIBLE_RADIUS * 2 }}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
        >
            <Card.Root
                appearance="solid"
                padding="none"
                className="absolute inset-x-0 top-1/2 -translate-y-1/2"
                style={{ height: CARD_HEIGHT }}
            />
            {teams.map(({ id, name, slug, tagline, description, miniCrest, profiles }, index) => {
                const offset = wrappedOffset(index, active, teams.length)
                const distance = Math.abs(offset)
                if (distance > VISIBLE_RADIUS + 1) return null
                const crest = getImage(miniCrest)
                const isActive = offset === 0
                return (
                    <Link
                        key={id}
                        to={`/teams/${slug}`}
                        state={{ newWindow: true }}
                        tabIndex={distance > VISIBLE_RADIUS ? -1 : undefined}
                        className="group absolute inset-x-0 top-1/2 px-4 text-primary no-underline transition-[transform,opacity] duration-500 ease-out hover:!opacity-100"
                        style={{ transform: `translateY(${rowTop(offset)}px)`, opacity: rowOpacity[distance] }}
                    >
                        <span className="flex items-center gap-3 text-base font-medium" style={{ height: ROW_HEIGHT }}>
                            {crest ? (
                                <GatsbyImage image={crest} alt="" className="size-8 shrink-0" />
                            ) : (
                                <CloudinaryImage
                                    alt=""
                                    className="size-8 shrink-0"
                                    src="https://res.cloudinary.com/dmukukwp6/image/upload/crest_mini_default_def12aa14a.png"
                                />
                            )}
                            <span className="group-hover:underline">{name}</span>
                        </span>
                        <span
                            aria-hidden={!isActive}
                            className={`grid gap-3 pl-11 transition-opacity duration-300 ${
                                isActive ? 'opacity-100 delay-200' : 'pointer-events-none opacity-0'
                            }`}
                        >
                            {(description || tagline) && (
                                <span className="line-clamp-2 text-sm text-secondary">
                                    {description ? stripHtml(description) : tagline}
                                </span>
                            )}
                            {isActive && <MemberAvatars profiles={profiles?.data ?? []} />}
                        </span>
                    </Link>
                )
            })}
        </div>
    )
}

export const SmallTeams = () => {
    const {
        allTeams,
        profiles: { totalCount: profilesTotalCount },
    } = useStaticQuery(graphql`
        {
            allTeams: allSqueakTeam(filter: { name: { ne: "Hedgehogs" }, crest: { publicId: { ne: null } } }) {
                nodes {
                    id
                    name
                    slug
                    tagline
                    description
                    profiles {
                        data {
                            id
                            attributes {
                                firstName
                                avatar {
                                    data {
                                        attributes {
                                            url
                                        }
                                    }
                                }
                            }
                        }
                    }
                    miniCrest {
                        gatsbyImageData(width: 64, height: 64)
                    }
                }
            }
            profiles: allSqueakProfile(filter: { teams: { data: { elemMatch: { id: { ne: null } } } } }) {
                totalCount
            }
        }
    `)

    // NOTE: Eventually we should round to the hundreds, but this is fine for now, we're not there yet :)
    const roundedProfilesTotalCount = Math.floor(profilesTotalCount / 10) * 10
    const teams = [...allTeams.nodes].sort((a: Team, b: Team) => a.name.localeCompare(b.name))

    return (
        <section className="@container mt-12">
            <div className="grid @3xl:grid-cols-2 items-center gap-x-16 gap-y-8">
                <div>
                    <h2 className="text-3xl font-bold mt-0 mb-4">
                        Join a startup <Emphasis color="tangerine">within a startup</Emphasis>
                    </h2>
                    <p className="mt-0">
                        Starting a job at a company of {roundedProfilesTotalCount}+ people can be intimidating!
                    </p>
                    <p>
                        With our <Link to="/handbook/company/small-teams">small teams</Link> structure, it's like
                        working at a startup <em>within</em> a startup. This allows each team to operate as autonomously
                        as possible.
                    </p>
                    <p className="mb-0">
                        Many of our team members are former founders. Here they can focus on building great products
                        without the distraction of running payroll, fundraising, etc - while still enjoying huge upside
                        potential.
                    </p>
                </div>
                <TeamWheel teams={teams} />
            </div>
        </section>
    )
}
