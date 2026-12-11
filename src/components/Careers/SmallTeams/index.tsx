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
import { prefersReducedMotion, usePageVisible } from 'components/UI/utils'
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
const SPIN_BASE_MS = 200
const SPIN_STEP_MS = 40
const SPIN_MAX_MS = 1000
const rowOpacity = [1, 0.6, 0.35, 0.15, 0]
const TICK_SPACING = 7
const TICK_MIN_WIDTH = 6
const TICK_MAX_WIDTH = 20
const TICK_CURVE_SPREAD = 2.5
const BOUNTY_DOT_GAP = 3
const TICK_RANGE = 32

const tickBulge = (distance: number) => Math.exp(-((distance / TICK_CURVE_SPREAD) ** 2))

type TeamScaleProps = {
    teams: Pick<Team, 'id' | 'openRoles'>[]
    active: number
    spinning: boolean
    onSpin: (steps: number) => void
}

const TeamScale = ({ teams, active, spinning, onSpin }: TeamScaleProps) => {
    const track = useRef({ active, position: active })
    if (track.current.active !== active) {
        const shift = wrappedOffset(active, track.current.active, teams.length)
        track.current = { active, position: track.current.position + shift }
    }
    const { position } = track.current
    const motion = `transition-[top,width,right,opacity] ease-out motion-reduce:transition-none ${
        spinning ? 'duration-100' : 'duration-500'
    }`

    const selectAt = (event: React.MouseEvent<HTMLDivElement>) => {
        const { top, height } = event.currentTarget.getBoundingClientRect()
        onSpin(Math.round((event.clientY - top - height / 2) / TICK_SPACING))
    }

    return (
        <div
            aria-hidden
            onClick={selectAt}
            className="relative mr-2 w-16 shrink-0 cursor-pointer self-stretch text-primary"
        >
            <span className="absolute left-0 top-1/2 -translate-y-1/2 font-mono text-[10px] leading-none tabular-nums text-secondary">
                {active + 1}/{teams.length}
            </span>
            <div className="absolute inset-y-0 right-0 w-8 [mask-image:linear-gradient(to_bottom,transparent,black_25%,black_75%,transparent)]">
                {Array.from({ length: TICK_RANGE * 2 + 1 }, (_, index) => {
                    const offset = index - TICK_RANGE
                    const slot = position + offset
                    const team = teams[((slot % teams.length) + teams.length) % teams.length]
                    const bulge = tickBulge(Math.abs(offset))
                    const width = TICK_MIN_WIDTH + (TICK_MAX_WIDTH - TICK_MIN_WIDTH) * bulge
                    const top = `calc(50% + ${offset * TICK_SPACING}px)`
                    return (
                        <React.Fragment key={slot}>
                            <span
                                className={`absolute right-0 h-0.5 -translate-y-1/2 rounded-full bg-current ${motion}`}
                                style={{ top, width, opacity: 0.4 + 0.6 * bulge }}
                            />
                            {team.openRoles > 0 && (
                                <span
                                    className={`absolute size-1 -translate-y-1/2 rounded-full bg-brand-blue dark:bg-brand-blue-lighter ${motion}`}
                                    style={{ top, right: width + BOUNTY_DOT_GAP }}
                                />
                            )}
                        </React.Fragment>
                    )
                })}
            </div>
        </div>
    )
}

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
    roles: Role[]
}

type Role = JobCustomFields & { fields: { title: string; html: string } }

const rolesByTeam = (jobs: Role[]) => {
    const roles = new Map<string, Role[]>()
    jobs.forEach((job) => {
        jobTeamNames(job).forEach((name) => {
            const key = name.toLowerCase()
            roles.set(key, [...(roles.get(key) ?? []), job])
        })
    })
    return roles
}

const INTRO_SECTIONS = ['about-posthog', 'things-we-care-about']

const roleSummary = (html: string) => {
    const doc = new DOMParser().parseFromString(html, 'text/html')
    const section = Array.from(doc.querySelectorAll('details')).find(
        (details) => !INTRO_SECTIONS.includes(details.querySelector('h2')?.id ?? '')
    )
    return Array.from(section?.querySelectorAll('p, li') ?? [])
        .map((element) => element.textContent?.trim())
        .filter(Boolean)
        .join(' ')
}

const RolesPreview = ({ roles }: { roles: Role[] }) => (
    <div className="grid gap-3">
        {roles.map((role) => (
            <div key={role.fields.title}>
                <div className="text-15 font-semibold leading-snug text-primary">{role.fields.title.trim()}</div>
                <p className="m-0 mt-1 line-clamp-3 text-13 text-secondary">{roleSummary(role.fields.html)}</p>
            </div>
        ))}
    </div>
)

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
    const [hovered, setHovered] = useState(false)
    const [focused, setFocused] = useState(false)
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
    const running = !hovered && !focused && !spinning && inView && pageVisible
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

    const spinBy = (steps: number) => {
        cancelAnimationFrame(momentum.current ?? 0)
        if (prefersReducedMotion()) {
            setActive(wrap(active + steps))
            return
        }
        const start = active
        const duration = Math.min(SPIN_MAX_MS, SPIN_BASE_MS + Math.abs(steps) * SPIN_STEP_MS)
        const startTime = performance.now()
        setSpinning(true)
        const step = (now: number) => {
            const progress = Math.min(1, (now - startTime) / duration)
            setActive(wrap(start + Math.round(steps * (1 - (1 - progress) ** 3))))
            if (progress < 1) {
                momentum.current = requestAnimationFrame(step)
                return
            }
            momentum.current = undefined
            setSpinning(false)
        }
        momentum.current = requestAnimationFrame(step)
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
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onFocus={() => setFocused(true)}
            onBlur={(event) => setFocused(event.currentTarget.contains(event.relatedTarget))}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onClickCapture={onClickCapture}
            onDragStart={(event) => event.preventDefault()}
        >
            <TeamScale teams={teams} active={active} spinning={spinning} onSpin={spinBy} />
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
                                        className="flex min-w-0 flex-1 items-center gap-3 text-left text-base font-medium text-primary"
                                    >
                                        <TeamLabel team={team} />
                                    </button>
                                )}
                                {team.openRoles > 0 && (
                                    <Badge
                                        href="#roles"
                                        color="blue"
                                        appearance="soft"
                                        className="shrink-0"
                                        aria-label={`See open roles on the ${team.name} team`}
                                        preview={<RolesPreview roles={team.roles} />}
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
                    fields {
                        title
                        html
                    }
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
    const roles = rolesByTeam(jobs.nodes)
    const teams: Team[] = allTeams.nodes
        .map((team: Omit<Team, 'openRoles' | 'roles'>) => {
            const teamRoles = roles.get(team.name.toLowerCase()) ?? []
            return { ...team, roles: teamRoles, openRoles: teamRoles.length }
        })
        .sort((a: Team, b: Team) => a.name.localeCompare(b.name))

    return (
        <section className="@container">
            <div className="grid @3xl:grid-cols-2 items-center gap-x-16 gap-y-8">
                <div>
                    <h2 className="text-3xl font-bold mt-0 mb-4">
                        Join a startup <Emphasis color="blue">within a startup</Emphasis>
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
