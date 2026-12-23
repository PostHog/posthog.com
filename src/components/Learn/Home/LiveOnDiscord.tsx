import { Video } from 'components/UI/Video'
import React, { useEffect, useState } from 'react'
import { IconCalendar, IconCoffee, IconMicrophone, IconRocket } from '@posthog/icons'
import { Button } from 'components/UI/Button'
import { Card } from 'components/UI/Card'
import { Menu } from 'components/UI/Menu'
import { FALLBACK_COPY, POSTHOG_DISCORD_INVITE_URL, labelSessionTime, useDiscordSessions } from './useDiscordSessions'
import type { DiscordSession } from '../../../api/discord-sessions'
import { useDiscordLive } from './useDiscordLive'

// Counts and the voice headcount come from the Discord bot (`useDiscordLive`). People in voice show only
// as a number, never names or avatars.
const SERVER = { name: 'PostHog Builders', established: 'Jan 2026' }

// The server clip, 30% faster than the original recording, and its first frame as the poster.
const ACTIVITY_VIDEO = 'https://res.cloudinary.com/dmukukwp6/video/upload/learn_discord_activity_37aebf0342.mp4'
const ACTIVITY_POSTER =
    'https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/learn_discord_activity_c160252ae6.jpg'
export const sectionHeading = 'm-0 text-2xl font-bold leading-tight tracking-tight text-primary'
const CALENDAR_PATH = '/calendar/discord.ics'
const BLINK_MS = 700

export function LiveDot({ className = 'bg-brand-green' }: { className?: string }): JSX.Element {
    return (
        <span className="relative flex size-2.5 shrink-0" aria-hidden="true">
            <span
                className={`absolute inline-flex size-full animate-ping rounded-full opacity-75 motion-reduce:animate-none ${className}`}
            />
            <span className={`relative inline-flex size-2.5 rounded-full ${className}`} />
        </span>
    )
}

function OnAirSign({ isLive }: { isLive: boolean }): JSX.Element {
    if (!isLive) {
        return (
            <span className="rounded-sm border border-dashed border-primary px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-widest text-secondary">
                Off air
            </span>
        )
    }
    return <BlinkingOnAir />
}

/**
 * "On air" with a blinking coral light, like a studio sign. The text is coral only in dark mode: brand coral is
 * 3.3:1 on the light card, under the 4.5:1 small text needs, so light mode uses the primary text color.
 * With a slow grow and shrink, a live room is obvious at a glance. Only the light blinks. A timer, not a CSS
 * animation, so no new Tailwind keyframes are needed. Stays still when the visitor asks for reduced motion.
 */
function BlinkingOnAir(): JSX.Element {
    const [isLit, setIsLit] = useState(true)
    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
        const id = window.setInterval(() => setIsLit((lit) => !lit), BLINK_MS)
        return () => window.clearInterval(id)
    }, [])
    return (
        <span className="inline-flex animate-grow-sm items-center gap-1.5 rounded-sm border border-primary px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-widest text-primary motion-reduce:animate-none dark:text-brand-coral">
            <span
                className={`size-2 rounded-full bg-brand-coral transition-opacity ${
                    isLit ? 'opacity-100' : 'opacity-0'
                }`}
                aria-hidden="true"
            />
            On air
        </span>
    )
}

// Which segments light up for each digit, in the order a b c d e f g (top, then clockwise, then middle).
const SEGMENTS_BY_DIGIT = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg']
const SEGMENT_RECTS: Record<string, [number, number, number, number]> = {
    a: [2, 0, 8, 2],
    b: [10, 2, 2, 7],
    c: [10, 11, 2, 7],
    d: [2, 18, 8, 2],
    e: [0, 11, 2, 7],
    f: [0, 2, 2, 7],
    g: [2, 9, 8, 2],
}

/** A digital-clock number, like a counter on a studio wall. Unlit segments stay faintly visible. */
function SevenSegment({ value }: { value: number }): JSX.Element {
    const digits = String(Math.min(value, 99)).split('')
    return (
        <span
            className="inline-flex gap-1 rounded-md bg-dark px-2 py-1.5 text-brand-green"
            role="img"
            aria-label={String(value)}
        >
            {digits.map((digit, i) => (
                <svg key={i} viewBox="0 0 12 20" className="h-9 w-[1.35rem]" aria-hidden="true">
                    {Object.entries(SEGMENT_RECTS).map(([segment, [x, y, width, height]]) => (
                        <rect
                            key={segment}
                            x={x}
                            y={y}
                            width={width}
                            height={height}
                            rx={0.6}
                            fill="currentColor"
                            opacity={SEGMENTS_BY_DIGIT[Number(digit)].includes(segment) ? 1 : 0.12}
                        />
                    ))}
                </svg>
            ))}
        </span>
    )
}

// Brand lemon and dark stripes, the "live, step in" tape across the top of the room card.
const HAZARD_TAPE =
    'h-2.5 [background-image:repeating-linear-gradient(135deg,theme(colors.brand.lemon.DEFAULT)_0_10px,theme(colors.dark)_10px_20px)]'

/** How many upcoming dates to list when nobody is in voice. */
const UP_NEXT_COUNT = 3

/** A sticker icon for a session: a coffee for coworking, a rocket for anything else (demo days and the like). */
function SessionSticker({ name }: { name: string }): JSX.Element {
    const Icon = /cowork/i.test(name) ? IconCoffee : IconRocket
    return (
        <span
            className="flex size-10 shrink-0 rotate-3 items-center justify-center rounded-md border border-primary bg-brand-lemon-lighter text-black shadow-sm"
            aria-hidden="true"
        >
            <Icon className="size-5" />
        </span>
    )
}

/**
 * One entry per date, soonest first. A weekly session comes from the feed as one session with several start
 * times, so without this a single recurring session would fill only one row.
 */
function nextDates(sessions: DiscordSession[]): DiscordSession[] {
    return sessions
        .flatMap((session) =>
            session.startTimes.map((startTime) => ({
                ...session,
                id: `${session.id}-${startTime}`,
                startTimes: [startTime],
            }))
        )
        .sort((a, b) => Date.parse(a.startTimes[0]) - Date.parse(b.startTimes[0]))
        .slice(0, UP_NEXT_COUNT)
}

/** The next few sessions as rows: date and time, the name, and a sticker icon. */
function UpNext(): JSX.Element {
    const { sessions, status } = useDiscordSessions()
    if (status === 'loading') return <p className="m-0 text-sm text-secondary">Loading the schedule…</p>
    if (status !== 'loaded') {
        const { title, detail } = FALLBACK_COPY[status]
        return (
            <p className="m-0 text-sm">
                <strong>{title}.</strong> <span className="text-secondary">{detail}.</span>
            </p>
        )
    }
    return (
        <ol className="m-0 flex list-none flex-col gap-2 p-0">
            {nextDates(sessions).map((session) => {
                const { weekday, month, day, time } = labelSessionTime(session)
                return (
                    <li
                        key={session.id}
                        className="flex items-center gap-3 rounded-md border border-primary bg-accent px-3 py-2.5"
                    >
                        <div className="min-w-0 flex-1">
                            <p className="m-0 text-xs text-secondary">
                                {weekday}, {month} {day} · {time}
                            </p>
                            <p className="m-0 font-bold">{session.name}</p>
                        </div>
                        <SessionSticker name={session.name} />
                    </li>
                )
            })}
        </ol>
    )
}

function subscribeToCalendar(): void {
    window.posthog?.capture('learn_community_action', { action: 'calendar_subscribe', calendar: 'apple_outlook' })
    window.location.href = `webcal://${window.location.host}${CALENDAR_PATH}`
}

// Google Calendar on the web ignores webcal:// links, so it gets its own "add by URL" link.
// Google fetches the feed from its servers, so this does not work on localhost.
function subscribeInGoogleCalendar(): void {
    window.posthog?.capture('learn_community_action', { action: 'calendar_subscribe', calendar: 'google' })
    const feed = encodeURIComponent(`webcal://${window.location.host}${CALENDAR_PATH}`)
    window.open(`https://calendar.google.com/calendar/render?cid=${feed}`, '_blank', 'noopener,noreferrer')
}

/**
 * The voice room and the schedule in one card. When someone is in voice, a live banner sits on top (the count,
 * the channel, and a join button) and the schedule stays below it. Otherwise the card is just the schedule.
 */
function Room({ hogs, channelName }: { hogs: number; channelName: string | null }): JSX.Element {
    const isLive = hogs > 0
    return (
        <Card.Root padding="none" className="overflow-hidden">
            {isLive && (
                <div className="border-b border-primary">
                    <div className={HAZARD_TAPE} aria-hidden="true" />
                    <div className="flex items-center gap-3 p-4">
                        <SevenSegment value={hogs} />
                        <div className="min-w-0 flex-1">
                            <p className="m-0 text-lg font-bold leading-tight">
                                {hogs === 1 ? 'hog' : 'hogs'} coworking
                            </p>
                            <p className="m-0 inline-flex items-center gap-1.5 text-sm text-secondary">
                                <IconCoffee className="size-4" />#{channelName ?? 'virtual-office'}
                            </p>
                        </div>
                        <OnAirSign isLive />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 px-4 pb-4">
                        <span className="text-sm font-bold">Come hang with other builders</span>
                        <Button
                            external
                            to={POSTHOG_DISCORD_INVITE_URL}
                            variant="primary"
                            size="sm"
                            icon={<IconMicrophone />}
                        >
                            Pull up a chair
                        </Button>
                    </div>
                </div>
            )}
            <div className="flex flex-1 flex-col gap-3 p-4">
                <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex min-w-0 items-center gap-2 font-bold">
                        <IconCalendar className="size-5" />
                        Up next
                    </span>
                    {!isLive && <OnAirSign isLive={false} />}
                </div>
                {!isLive && (
                    <p className="m-0 text-sm text-secondary">
                        Nobody is in voice right now. Here's what's on the schedule.
                    </p>
                )}
                <UpNext />
            </div>
            <Card.StatusBar className="justify-between gap-3 px-4 py-2.5">
                <span>Your time zone</span>
                <Menu.Root>
                    <Menu.Trigger
                        render={
                            <Button size="sm" icon={<IconCalendar />}>
                                Add to calendar
                            </Button>
                        }
                    />
                    <Menu.Popup align="end">
                        <Menu.Item onClick={subscribeInGoogleCalendar}>Google Calendar</Menu.Item>
                        <Menu.Item onClick={subscribeToCalendar}>Apple or Outlook calendar</Menu.Item>
                        <Menu.LinkItem
                            href={CALENDAR_PATH}
                            download="posthog-discord.ics"
                            onClick={() =>
                                window.posthog?.capture('learn_community_action', {
                                    action: 'calendar_subscribe',
                                    calendar: 'ics_download',
                                })
                            }
                        >
                            Download .ics file
                        </Menu.LinkItem>
                    </Menu.Popup>
                </Menu.Root>
            </Card.StatusBar>
        </Card.Root>
    )
}

function ServerCard(): JSX.Element {
    return (
        <Card.Root padding="none" className="overflow-hidden">
            {/* The clip grows to fill any extra height, so the card never has empty space under it. */}
            <div className="relative min-h-64 flex-1 overflow-hidden bg-dark">
                <Video
                    src={ACTIVITY_VIDEO}
                    poster={ACTIVITY_POSTER}
                    label="Messages scrolling by in the PostHog Builders Discord"
                    frame={false}
                    loading="eager"
                    preload="auto"
                    wrapperClassName="absolute inset-0 [&>div]:size-full [&>div]:rounded-none"
                    className="aspect-auto size-full object-cover object-left-top"
                />
            </div>
            <Card.StatusBar className="justify-between gap-3 px-4 py-2.5">
                <span>
                    <strong className="font-semibold text-primary">{SERVER.name}</strong> · Est. {SERVER.established}
                </span>
                <Button external to={POSTHOG_DISCORD_INVITE_URL} size="sm">
                    Go to the server
                </Button>
            </Card.StatusBar>
        </Card.Root>
    )
}

/** A live view of the Discord server: online and member counts, and who is in the coworking voice channel. */
export default function LiveOnDiscord(): JSX.Element {
    const { feed } = useDiscordLive()
    const hogs = feed?.voice.count ?? 0

    return (
        <section className="-mt-10">
            <div className="grid gap-x-4 gap-y-4 @3xl:grid-cols-[3fr_2fr] @3xl:gap-y-1">
                <h2 className="m-0 flex items-end justify-end gap-2 pr-6 text-primary">
                    <svg
                        aria-hidden
                        viewBox="0 0 64 48"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-12 w-16 opacity-75"
                    >
                        <path d="M60 12c-20-9-44-2-46 30" />
                        <path d="M25 33c-4 3-8 6-11 10-2-5-5-9-9-13" />
                    </svg>
                    <span className="rotate-3 whitespace-nowrap pb-3 text-4xl font-normal leading-none [font-family:'Reenie_Beanie',cursive]">
                        Get in there!
                    </span>
                </h2>
                <div className="grid @3xl:col-start-1 @3xl:row-start-2">
                    <ServerCard />
                </div>
                <div className="grid @3xl:col-start-2 @3xl:row-start-2">
                    <Room hogs={hogs} channelName={feed?.voice.channelName ?? null} />
                </div>
            </div>
        </section>
    )
}
