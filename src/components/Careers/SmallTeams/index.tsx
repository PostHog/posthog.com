import React, { useEffect, useRef, useState } from 'react'
import { Emphasis } from 'components/UI/Emphasis'
import { graphql, useStaticQuery } from 'gatsby'
import { GatsbyImage, getImage } from 'gatsby-plugin-image'
import Link from 'components/Link'
import { PreviewLink, startedMembers, TeamMemberAvatars, TeamPreview } from '../ProfilePreviews'
import type { TeamMemberProfile } from '../ProfilePreviews'
import { jobTeamNames, SELECT_TEAM_ROLE_EVENT } from '../JobListings'
import type { JobCustomFields } from '../JobListings'
import CloudinaryImage from 'components/CloudinaryImage'
import { Badge } from 'components/UI/Badge'
import { Card } from 'components/UI/Card'
import { usePageVisible } from 'components/UI/utils'
import { useInView } from 'react-intersection-observer'

const ROW_HEIGHT = 44
const CARD_HEIGHT = 152
const CARD_INSET = 12
const VISIBLE_RADIUS = 3
const MAX_AVATARS = 7
const TICK_MS = 3000
const DRAG_STEP_PX = 16
const DRAG_THRESHOLD_PX = 4
const MOMENTUM_FRICTION = 0.94
const MOMENTUM_SCALE = 0.5
const STOP_VELOCITY = 0.02
const MIN_FLING_VELOCITY = 0.4
const RELEASE_WINDOW_MS = 80
const rowOpacity = [1, 0.6, 0.35, 0.15, 0]
const tickWidths = ['w-5', 'w-3.5', 'w-2.5', 'w-1.5']
const tickOpacities = ['opacity-100', 'opacity-70', 'opacity-50', 'opacity-40']

const TeamScale = ({ teams, active, spinning }: { teams: Team[]; active: number; spinning: boolean }) => (
    <div aria-hidden className="relative w-6 shrink-0 self-stretch text-primary" style={{ marginBlock: ROW_HEIGHT }}>
        {teams.map((team, index) => {
            const step = Math.min(Math.abs(index - active), tickWidths.length - 1)
            return (
                <span
                    key={team.id}
                    className={`absolute left-0 h-0.5 -translate-y-1/2 rounded-full transition-[width,opacity] ease-out motion-reduce:transition-none ${
                        team.openRoles > 0 ? 'bg-orange' : `bg-current ${tickOpacities[step]}`
                    } ${tickWidths[step]} ${spinning ? 'duration-100' : 'duration-500'}`}
                    style={{ top: `${((index + 0.5) / teams.length) * 100}%` }}
                />
            )
        })}
    </div>
)

type Team = {
    id: string
    name: string
    slug: string
    tagline: string | null
    description: string | null
    miniCrest: any
    crest: { data: { attributes: { url: string } } | null } | null
    profiles: { data: TeamMemberProfile[] }
    openRoles: number
}

const openRolesByTeam = (jobs: JobCustomFields[]) => {
    const counts = new Map<string, number>()
    jobs.forEach((job) => {
        jobTeamNames(job).forEach((name) => counts.set(name.toLowerCase(), (counts.get(name.toLowerCase()) ?? 0) + 1))
    })
    return counts
}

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

const rowPosition = (offset: number) => {
    if (offset === 0) return { top: 0, transform: `translateY(${CARD_INSET}px)` }
    if (offset > 0) return { top: '100%', transform: `translateY(${(offset - 1) * ROW_HEIGHT}px)` }
    return { top: 0, transform: `translateY(${offset * ROW_HEIGHT}px)` }
}

const TeamLabel = ({ team: { miniCrest, name } }: { team: Team }) => {
    const crest = getImage(miniCrest)
    return (
        <span className="flex items-center gap-3" style={{ height: ROW_HEIGHT }}>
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
    )
}

type TeamDetailsProps = { team: Team; showAvatars: boolean; className?: string }

const TeamDetails = ({ team: { description, tagline, profiles }, showAvatars, className = '' }: TeamDetailsProps) => (
    <span className={`grid gap-3 pb-3 pl-11 ${className}`}>
        {(description || tagline) && (
            <span className="line-clamp-2 text-sm text-secondary">
                {description ? stripHtml(description) : tagline}
            </span>
        )}
        {showAvatars && <TeamMemberAvatars profiles={startedMembers(profiles?.data ?? [])} max={MAX_AVATARS} />}
    </span>
)

const TeamWheel = ({ teams }: { teams: Team[] }) => {
    const [active, setActive] = useState(0)
    const [paused, setPaused] = useState(false)
    const [spinning, setSpinning] = useState(false)
    const drag = useRef<{
        pointerId: number
        startIndex: number
        lastY: number
        lastTime: number
        distance: number
        velocity: number
        moved: boolean
    } | null>(null)
    const momentum = useRef<number>()
    const suppressClick = useRef(false)
    const focusActiveRow = useRef(false)
    const container = useRef<HTMLDivElement | null>(null)
    const [inViewRef, inView] = useInView()
    const pageVisible = usePageVisible()
    const running = !paused && !spinning && inView && pageVisible
    const wrap = (index: number) => ((index % teams.length) + teams.length) % teams.length

    useEffect(() => {
        setActive(Math.floor(Math.random() * teams.length))
    }, [teams.length])

    useEffect(() => {
        if (!running) return
        const timer = window.setInterval(() => setActive((current) => (current + 1) % teams.length), TICK_MS)
        return () => window.clearInterval(timer)
    }, [running, teams.length])

    useEffect(() => {
        if (!focusActiveRow.current) return
        focusActiveRow.current = false
        container.current?.querySelector<HTMLElement>(`[data-team-index="${active}"] a`)?.focus({ preventScroll: true })
    }, [active])

    useEffect(() => () => cancelAnimationFrame(momentum.current ?? 0), [])

    const spinTo = (index: number) => {
        focusActiveRow.current = true
        setActive(index)
    }

    const coast = (startIndex: number, startDistance: number, startVelocity: number) => {
        let distance = startDistance
        let velocity = startVelocity
        let last = performance.now()
        const step = (now: number) => {
            const elapsed = now - last
            last = now
            distance += velocity * elapsed
            velocity *= Math.pow(MOMENTUM_FRICTION, elapsed / 16)
            setActive(wrap(startIndex - Math.round(distance / DRAG_STEP_PX)))
            if (Math.abs(velocity) > STOP_VELOCITY) {
                momentum.current = requestAnimationFrame(step)
                return
            }
            momentum.current = undefined
            setSpinning(false)
        }
        momentum.current = requestAnimationFrame(step)
    }

    const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
        if (event.button !== 0) return
        cancelAnimationFrame(momentum.current ?? 0)
        momentum.current = undefined
        drag.current = {
            pointerId: event.pointerId,
            startIndex: active,
            lastY: event.clientY,
            lastTime: event.timeStamp,
            distance: 0,
            velocity: 0,
            moved: false,
        }
    }

    const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
        const current = drag.current
        if (!current || current.pointerId !== event.pointerId) return
        const delta = event.clientY - current.lastY
        const elapsed = Math.max(event.timeStamp - current.lastTime, 1)
        current.distance += delta
        current.velocity = current.velocity * 0.2 + (delta / elapsed) * 0.8
        current.lastY = event.clientY
        current.lastTime = event.timeStamp
        if (!current.moved) {
            if (Math.abs(current.distance) < DRAG_THRESHOLD_PX) return
            current.moved = true
            setSpinning(true)
            event.currentTarget.setPointerCapture(event.pointerId)
        }
        setActive(wrap(current.startIndex - Math.round(current.distance / DRAG_STEP_PX)))
    }

    const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
        const current = drag.current
        if (!current || current.pointerId !== event.pointerId) return
        drag.current = null
        suppressClick.current = current.moved
        if (!current.moved) return
        const releasedRecently = event.timeStamp - current.lastTime < RELEASE_WINDOW_MS
        if (releasedRecently && Math.abs(current.velocity) > MIN_FLING_VELOCITY) {
            coast(current.startIndex, current.distance, current.velocity * MOMENTUM_SCALE)
            return
        }
        setSpinning(false)
    }

    const onClickCapture = (event: React.MouseEvent<HTMLDivElement>) => {
        if (!suppressClick.current) return
        suppressClick.current = false
        event.preventDefault()
        event.stopPropagation()
    }

    return (
        <div
            ref={(element) => {
                inViewRef(element)
                container.current = element
            }}
            className="not-prose relative flex touch-pan-x select-none items-center overflow-hidden"
            style={{ height: CARD_HEIGHT + ROW_HEIGHT * VISIBLE_RADIUS * 2 }}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onClickCapture={onClickCapture}
            onDragStart={(event) => event.preventDefault()}
        >
            <TeamScale teams={teams} active={active} spinning={spinning} />
            <div
                className="relative w-full"
                style={{ paddingBlock: CARD_INSET, minHeight: ROW_HEIGHT + CARD_INSET * 2 }}
            >
                <Card.Root appearance="solid" padding="none" className="absolute inset-0" />
                {teams.map((team, index) => {
                    const offset = wrappedOffset(index, active, teams.length)
                    if (Math.abs(offset) > 1) return null
                    return (
                        <div
                            key={team.id}
                            aria-hidden
                            className={`invisible grid px-4 transition-[grid-template-rows] ease-out motion-reduce:transition-none ${
                                offset === 0 && !spinning ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                            } ${spinning ? 'duration-150' : 'duration-500'}`}
                        >
                            <div className="min-h-0 overflow-hidden">
                                <div style={{ height: ROW_HEIGHT }} />
                                <TeamDetails team={team} showAvatars />
                            </div>
                        </div>
                    )
                })}
                {teams.map((team, index) => {
                    const offset = wrappedOffset(index, active, teams.length)
                    const distance = Math.abs(offset)
                    if (distance > VISIBLE_RADIUS + 1) return null
                    const isActive = offset === 0
                    return (
                        <div
                            key={team.id}
                            data-team-index={index}
                            className={`group absolute inset-x-0 px-4 text-primary ease-out hover:!opacity-100 motion-reduce:transition-none ${
                                spinning
                                    ? 'transition-[top,transform,opacity] duration-150'
                                    : 'transition-[top,transform,opacity] duration-500'
                            }`}
                            style={{ ...rowPosition(offset), opacity: rowOpacity[distance] }}
                        >
                            <div className="flex items-center justify-between gap-2">
                                {isActive ? (
                                    <PreviewLink
                                        to={`/teams/${team.slug}`}
                                        className="flex items-center gap-3 text-base font-medium text-primary no-underline"
                                        preview={
                                            <TeamPreview
                                                name={team.name}
                                                crest={team.crest?.data?.attributes?.url}
                                                tagline={team.tagline ?? undefined}
                                            />
                                        }
                                    >
                                        <TeamLabel team={team} />
                                    </PreviewLink>
                                ) : (
                                    <button
                                        type="button"
                                        tabIndex={distance > VISIBLE_RADIUS ? -1 : undefined}
                                        onClick={() => spinTo(index)}
                                        className="flex w-full items-center gap-3 text-left text-base font-medium text-primary"
                                    >
                                        <TeamLabel team={team} />
                                    </button>
                                )}
                                {team.openRoles > 0 && (
                                    <Badge
                                        href="#roles"
                                        color="tangerine"
                                        appearance="soft"
                                        className="shrink-0"
                                        aria-label={`See open roles on the ${team.name} team`}
                                        onClick={(event) => {
                                            event.preventDefault()
                                            window.dispatchEvent(
                                                new CustomEvent(SELECT_TEAM_ROLE_EVENT, { detail: team.name })
                                            )
                                        }}
                                    >
                                        {team.openRoles} {team.openRoles === 1 ? 'bounty' : 'bounties'} out
                                    </Badge>
                                )}
                            </div>
                            <TeamDetails
                                team={team}
                                showAvatars={isActive && !spinning}
                                className={`transition-opacity ${
                                    isActive && !spinning
                                        ? 'opacity-100 delay-200 duration-300'
                                        : 'pointer-events-none opacity-0 duration-100'
                                }`}
                            />
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

export const SmallTeams = () => {
    const {
        allTeams,
        profiles: { totalCount: profilesTotalCount },
        jobs,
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
                                lastName
                                companyRole
                                location
                                startDate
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
                    crest {
                        data {
                            attributes {
                                url
                            }
                        }
                    }
                }
            }
            profiles: allSqueakProfile(filter: { teams: { data: { elemMatch: { id: { ne: null } } } } }) {
                totalCount
            }
            jobs: allAshbyJobPosting(filter: { isListed: { eq: true } }) {
                nodes {
                    parent {
                        ... on AshbyJob {
                            customFields {
                                title
                                value
                            }
                        }
                    }
                }
            }
        }
    `)

    // NOTE: Eventually we should round to the hundreds, but this is fine for now, we're not there yet :)
    const roundedProfilesTotalCount = Math.floor(profilesTotalCount / 10) * 10
    const openRoles = openRolesByTeam(jobs.nodes)
    const teams: Team[] = allTeams.nodes
        .map((team: Omit<Team, 'openRoles'>) => ({ ...team, openRoles: openRoles.get(team.name.toLowerCase()) ?? 0 }))
        .sort((a: Team, b: Team) => a.name.localeCompare(b.name))

    return (
        <section className="@container">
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
                        Many of our team members are former founders. At PostHog, they can focus on building great
                        products without the distraction of running payroll, fundraising, and so on, while still
                        enjoying huge upside potential.
                    </p>
                </div>
                <TeamWheel teams={teams} />
            </div>
        </section>
    )
}
