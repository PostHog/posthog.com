import React, { useCallback, useEffect, useRef, useState } from 'react'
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
const VISIBLE_ROWS = 3
const ROW_OPACITY = [1, 0.6, 0.35, 0.15, 0]
const MAX_AVATARS = 7
const AUTOPLAY_MS = 3000
const EASE_MS = 140
const FLING_EASE_MS = 325
const ARRIVE_DISTANCE = 0.002
const SETTLE_DISTANCE = 0.1
const DRAG_THRESHOLD_PX = 4
const RELEASE_WINDOW_MS = 80
const WHEEL_ROW_PX = 60
const WHEEL_LINE_PX = 16
const WHEEL_SNAP_MS = 120
const PAGE_SCROLL_HANDOFF_MS = 200
const TICK_SPACING = 7
const TICK_MIN_WIDTH = 6
const TICK_MAX_WIDTH = 20
const TICK_CURVE_SPREAD = 2.5
const TICK_BULGE_RANGE = 8
const TICK_STRIP_COPIES = 3
const TICK_WIDTH = `calc(${TICK_MIN_WIDTH}px + ${TICK_MAX_WIDTH - TICK_MIN_WIDTH}px * var(--bulge))`
const TICK_OPACITY = 'calc(0.4 + 0.6 * var(--bulge))'

const wrap = (index: number, count: number) => ((index % count) + count) % count

const wrappedOffset = (offset: number, count: number) => {
    const wrapped = wrap(offset, count)
    return wrapped > count / 2 ? wrapped - count : wrapped
}

const lerp = (from: number, to: number, progress: number) => from + (to - from) * progress

const rowTop = (offset: number) => {
    if (offset <= -1) return offset * ROW_HEIGHT
    if (offset < 0) return lerp(-ROW_HEIGHT, CARD_INSET, offset + 1)
    if (offset < 1) return lerp(CARD_INSET, CARD_HEIGHT, offset)
    return CARD_HEIGHT + (offset - 1) * ROW_HEIGHT
}

const rowStyle = (offset: number) => {
    const distance = Math.abs(offset)
    if (distance > VISIBLE_ROWS + 1) return { visibility: 'hidden' } as const
    const step = Math.floor(distance)
    return {
        visibility: 'visible',
        transform: `translateY(${rowTop(offset)}px)`,
        opacity: String(lerp(ROW_OPACITY[step], ROW_OPACITY[step + 1] ?? 0, distance - step)),
    } as const
}

const tickBulge = (distance: number) =>
    Math.abs(distance) > TICK_BULGE_RANGE ? '0' : String(Math.exp(-((distance / TICK_CURVE_SPREAD) ** 2)))

const useDialMotion = (render: (position: number) => void) => {
    const [settled, setSettled] = useState(true)
    const motion = useRef({ position: 0, target: 0, ease: EASE_MS, frame: 0, last: 0 })
    const renderRef = useRef(render)
    renderRef.current = render

    const moveTo = useCallback((target: number, ease = EASE_MS) => {
        const state = motion.current
        state.target = target
        state.ease = prefersReducedMotion() ? 0 : ease
        setSettled(false)
        if (state.frame) return
        state.last = performance.now()
        const step = (now: number) => {
            const elapsed = Math.max(now - state.last, 0)
            state.last = now
            const gap = state.target - state.position
            const arrived = !state.ease || Math.abs(gap) < ARRIVE_DISTANCE
            state.position = arrived ? state.target : state.position + gap * (1 - Math.exp(-elapsed / state.ease))
            renderRef.current(state.position)
            state.frame = arrived ? 0 : requestAnimationFrame(step)
            setSettled(Number.isInteger(state.target) && Math.abs(state.target - state.position) < SETTLE_DISTANCE)
        }
        state.frame = requestAnimationFrame(step)
    }, [])

    useEffect(() => () => cancelAnimationFrame(motion.current.frame), [])

    return { motion, moveTo, settled }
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

type TeamScaleProps = { teams: Team[]; active: number; onSpin: (steps: number) => void }

const TeamScale = ({ teams, active, onSpin }: TeamScaleProps) => {
    const spinToClick = (event: React.MouseEvent<HTMLDivElement>) => {
        const { top, height } = event.currentTarget.getBoundingClientRect()
        onSpin(Math.round((event.clientY - top - height / 2) / TICK_SPACING))
    }

    return (
        <div
            aria-hidden
            onClick={spinToClick}
            className="relative mr-2 w-16 shrink-0 cursor-pointer self-stretch text-primary"
        >
            <span className="absolute left-0 top-1/2 -translate-y-1/2 font-mono text-[10px] leading-none tabular-nums text-secondary">
                {active + 1}/{teams.length}
            </span>
            <div className="absolute inset-y-0 right-0 w-8 [mask-image:linear-gradient(to_bottom,transparent,black_25%,black_75%,transparent)]">
                <div data-tick-strip className="absolute inset-0 will-change-transform">
                    {Array.from({ length: teams.length * TICK_STRIP_COPIES }, (_, index) => {
                        const offset = index - teams.length
                        const style = {
                            top: `calc(50% + ${offset * TICK_SPACING}px)`,
                            width: TICK_WIDTH,
                            '--bulge': tickBulge(offset),
                        } as React.CSSProperties
                        return (
                            <span
                                key={offset}
                                data-tick
                                className="absolute right-0 h-0.5 -translate-y-1/2"
                                style={style}
                            >
                                <span
                                    className="absolute inset-0 rounded-full bg-current"
                                    style={{ opacity: TICK_OPACITY }}
                                />
                                {teams[index % teams.length].openRoles > 0 && (
                                    <span className="absolute right-full top-1/2 mr-[3px] size-1 -translate-y-1/2 rounded-full bg-brand-blue dark:bg-brand-blue-lighter" />
                                )}
                            </span>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}

type TeamRowProps = { team: Team; index: number; count: number; isActive: boolean; onSelect: (index: number) => void }

const TeamRow = React.memo(function TeamRow({ team, index, count, isActive, onSelect }: TeamRowProps) {
    const crest = getImage(team.miniCrest)
    const label = (
        <>
            <span className="size-8 shrink-0" />
            <span className="group-hover:underline">{team.name}</span>
        </>
    )
    const labelClassName = 'flex items-center gap-3 text-base font-medium text-primary'

    return (
        <div
            data-team-row
            className="group absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-2 px-4 will-change-transform hover:!opacity-100"
            style={{ height: ROW_HEIGHT, ...rowStyle(wrappedOffset(index, count)) }}
        >
            <span className="pointer-events-none absolute left-4 top-1/2 size-8 -translate-y-1/2">
                {crest ? (
                    <GatsbyImage image={crest} alt="" className="size-8" />
                ) : (
                    <CloudinaryImage
                        alt=""
                        className="size-8"
                        src="https://res.cloudinary.com/dmukukwp6/image/upload/crest_mini_default_def12aa14a.png"
                    />
                )}
            </span>
            {isActive ? (
                <PreviewLink
                    to={`/teams/${team.slug}`}
                    className={`${labelClassName} no-underline`}
                    preview={
                        <TeamPreview
                            name={team.name}
                            crest={team.crest?.data?.attributes?.url}
                            tagline={team.tagline ?? undefined}
                        />
                    }
                >
                    {label}
                </PreviewLink>
            ) : (
                <button
                    type="button"
                    onClick={() => onSelect(index)}
                    className={`${labelClassName} min-w-0 flex-1 text-left`}
                >
                    {label}
                </button>
            )}
            {team.openRoles > 0 && (
                <Badge
                    to="#roles"
                    color="blue"
                    appearance="soft"
                    className="shrink-0"
                    aria-label={`See open roles on the ${team.name} team`}
                    preview={<RolesPreview roles={team.roles} />}
                    onClick={(event) => {
                        event.preventDefault()
                        window.dispatchEvent(new CustomEvent(SELECT_TEAM_ROLE_EVENT, { detail: team.name }))
                    }}
                >
                    {team.openRoles} {team.openRoles === 1 ? 'bounty' : 'bounties'} out
                </Badge>
            )}
        </div>
    )
})

const TeamDetails = ({ team: { description, tagline, profiles }, visible }: { team: Team; visible: boolean }) => (
    <div
        className={`@container absolute inset-x-0 z-10 grid gap-3 pl-[3.75rem] pr-4 transition-opacity ${
            visible ? 'opacity-100 duration-200' : 'pointer-events-none opacity-0 duration-100'
        }`}
        style={{ top: CARD_INSET + ROW_HEIGHT }}
    >
        {(description || tagline) && (
            <span className="line-clamp-1 text-sm text-secondary @xs:line-clamp-2">
                {description ? stripHtml(description) : tagline}
            </span>
        )}
        <TeamMemberAvatars profiles={startedMembers(profiles?.data ?? [])} max={MAX_AVATARS} />
    </div>
)

const TeamDial = ({ teams }: { teams: Team[] }) => {
    const count = teams.length
    const [active, setActive] = useState(0)
    const [hovered, setHovered] = useState(false)
    const [focused, setFocused] = useState(false)
    const container = useRef<HTMLDivElement | null>(null)
    const drag = useRef<{
        pointerId: number
        startY: number
        startPosition: number
        lastY: number
        lastTime: number
        velocity: number
        moved: boolean
    } | null>(null)
    const suppressClick = useRef(false)
    const focusActiveRow = useRef(false)
    const detailsTeam = useRef(active)
    const [inViewRef, inView] = useInView()
    const pageVisible = usePageVisible()

    const { motion, moveTo, settled } = useDialMotion((position) => {
        const root = container.current
        if (!root) return
        root.querySelectorAll<HTMLElement>('[data-team-row]').forEach((row, index) => {
            Object.assign(row.style, rowStyle(wrappedOffset(index - position, count)))
        })
        const stripPosition = wrap(position, count)
        const strip = root.querySelector<HTMLElement>('[data-tick-strip]')
        if (strip) strip.style.transform = `translateY(${-stripPosition * TICK_SPACING}px)`
        root.querySelectorAll<HTMLElement>('[data-tick]').forEach((tick, index) => {
            const bulge = tickBulge(index - count - stripPosition)
            if (tick.style.getPropertyValue('--bulge') !== bulge) tick.style.setProperty('--bulge', bulge)
        })
        setActive(wrap(Math.round(position), count))
    })
    if (settled) detailsTeam.current = active

    const spinBy = useCallback((steps: number) => moveTo(Math.round(motion.current.target) + steps), [motion, moveTo])

    const select = useCallback(
        (index: number) => {
            const center = Math.round(motion.current.position)
            focusActiveRow.current = true
            moveTo(center + wrappedOffset(index - center, count))
        },
        [motion, moveTo, count]
    )

    useEffect(() => moveTo(Math.floor(Math.random() * count), 0), [moveTo, count])

    const running = settled && !hovered && !focused && inView && pageVisible
    useEffect(() => {
        if (!running) return
        const timer = window.setInterval(() => spinBy(1), AUTOPLAY_MS)
        return () => window.clearInterval(timer)
    }, [running, spinBy])

    useEffect(() => {
        if (!settled || !focusActiveRow.current) return
        focusActiveRow.current = false
        const row = container.current?.querySelectorAll<HTMLElement>('[data-team-row]')[active]
        row?.querySelector('a')?.focus({ preventScroll: true })
    }, [settled, active])

    useEffect(() => {
        const element = container.current
        if (!element) return
        let lastPageScroll = 0
        let snapTimer = 0

        const onPageScroll = () => {
            lastPageScroll = performance.now()
        }

        const onWheel = (event: WheelEvent) => {
            if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
            if (performance.now() - lastPageScroll < PAGE_SCROLL_HANDOFF_MS) return
            event.preventDefault()
            const pixels = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? event.deltaY * WHEEL_LINE_PX : event.deltaY
            moveTo(motion.current.target + pixels / WHEEL_ROW_PX)
            window.clearTimeout(snapTimer)
            snapTimer = window.setTimeout(() => moveTo(Math.round(motion.current.target)), WHEEL_SNAP_MS)
        }

        element.addEventListener('wheel', onWheel, { passive: false })
        document.addEventListener('scroll', onPageScroll, { capture: true, passive: true })
        return () => {
            element.removeEventListener('wheel', onWheel)
            document.removeEventListener('scroll', onPageScroll, { capture: true })
            window.clearTimeout(snapTimer)
        }
    }, [motion, moveTo])

    const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
        if (event.button !== 0) return
        drag.current = {
            pointerId: event.pointerId,
            startY: event.clientY,
            startPosition: motion.current.position,
            lastY: event.clientY,
            lastTime: event.timeStamp,
            velocity: 0,
            moved: false,
        }
    }

    const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
        const current = drag.current
        if (!current || current.pointerId !== event.pointerId) return
        const travelled = event.clientY - current.startY
        if (!current.moved) {
            if (Math.abs(travelled) < DRAG_THRESHOLD_PX) return
            current.moved = true
            event.currentTarget.setPointerCapture(event.pointerId)
        }
        const elapsed = Math.max(event.timeStamp - current.lastTime, 1)
        current.velocity = current.velocity * 0.2 + ((event.clientY - current.lastY) / elapsed) * 0.8
        current.lastY = event.clientY
        current.lastTime = event.timeStamp
        moveTo(current.startPosition - travelled / ROW_HEIGHT, 0)
    }

    const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
        const current = drag.current
        if (!current || current.pointerId !== event.pointerId) return
        drag.current = null
        suppressClick.current = current.moved
        if (!current.moved) return
        const flung = event.timeStamp - current.lastTime < RELEASE_WINDOW_MS
        const coast = flung ? (current.velocity * FLING_EASE_MS) / ROW_HEIGHT : 0
        moveTo(Math.round(motion.current.position - coast), FLING_EASE_MS)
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
            style={{ height: CARD_HEIGHT + ROW_HEIGHT * VISIBLE_ROWS * 2 }}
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
            <TeamScale teams={teams} active={active} onSpin={spinBy} />
            <div className="relative min-w-0 flex-1" style={{ height: CARD_HEIGHT }}>
                <Card.Root appearance="solid" padding="none" className="absolute inset-0" />
                <TeamDetails team={teams[detailsTeam.current]} visible={settled} />
                {teams.map((team, index) => (
                    <TeamRow
                        key={team.id}
                        team={team}
                        index={index}
                        count={count}
                        isActive={settled && index === active}
                        onSelect={select}
                    />
                ))}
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
                                country
                                color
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
                <TeamDial teams={teams} />
            </div>
        </section>
    )
}
