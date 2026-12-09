import React, { useEffect, useState } from 'react'
import { IconCalendar, IconCoffee, IconMicrophone, IconRocket } from '@posthog/icons'
// Named imports only: a namespace import pulls every hedgehog into the bundle (see Hogpedia/hogs.ts).
import { HedgehogRemoteWork } from '@posthog/brand/hoggies'
import { Logo } from '@posthog/brand/logo'
import OSButton from 'components/OSButton'
import { Button } from 'components/UI/Button'
import { ToggleGroup } from 'components/RadixUI/ToggleGroup'
import { Badge } from 'components/UI/Badge'
import type { DiscordSession } from '../../../api/discord-sessions'
import { POSTHOG_DISCORD_INVITE_URL, labelSessionTime, useDiscordSessions } from './useDiscordSessions'

// TODO: Concept only. Replace the sample data with the Discord widget or the bot once the design is agreed.
// The counts can come from the invite (approximate_presence_count). Voice channel occupancy needs the bot.
// We show anonymous hogs, not member names or avatars, because members never agreed to show up on posthog.com.
const SAMPLE_SERVER = { name: 'PostHog Builders', online: 214, members: 1430, established: 'Jan 2026' }

// Only the coworking channel for now. It is the one people drop into without an event.
const SAMPLE_ROOM = {
    name: 'virtual-coworking',
    blurb: 'Heads down, mics mostly muted. Say hi, then get to work.',
    hogs: 4,
}

type PreviewState = 'live' | 'empty'

// TODO: Remove this toggle when real data replaces the sample. It lets reviewers see both states.
const PREVIEW_OPTIONS = [
    { label: 'Live', value: 'live', default: true },
    { label: 'Empty', value: 'empty' },
]

// Brand colors for the anonymous hogs, so a full room looks like a crowd and not a list of grey dots.
const HOG_COLORS = [
    'bg-brand-blue-lighter',
    'bg-brand-tangerine-lighter',
    'bg-brand-purple-lighter',
    'bg-brand-teal-lighter',
    'bg-brand-yellow-lighter',
]
// The pixel hog from Hedgehog mode. Every seat is the same hog in a different color, so nobody is identifiable.
const HOG_IMAGE = 'https://res.cloudinary.com/dmukukwp6/image/upload/w_64/hedgehog_mode_eaf3d50472.png'
// TODO: The clip shows real members' names, avatars, and messages. Before it ships, get their OK or blur them,
// and move the file to Cloudinary like the site's other videos. It is 30% faster than the original recording.
const ACTIVITY_VIDEO = '/videos/learn-discord-activity'
const CALENDAR_PATH = '/api/discord-sessions?format=ics'
const HOUR_MS = 60 * 60 * 1000

// Sample sessions for when the feed does not load (it does not on a local dev server).
const sampleSessions = (nowMs: number): DiscordSession[] =>
    [
        { name: 'Virtual coworking', hours: 20, channelName: 'virtual-coworking' },
        { name: 'Demo day', hours: 50, channelName: 'demo-day-stage' },
        { name: 'Virtual coworking', hours: 92, channelName: 'virtual-coworking' },
    ].map(({ name, hours, channelName }, index) => ({
        id: `sample-${index}`,
        name,
        isLive: false,
        startTimes: [new Date(Math.ceil(nowMs / HOUR_MS) * HOUR_MS + hours * HOUR_MS).toISOString()],
        channelName,
        location: null,
        url: POSTHOG_DISCORD_INVITE_URL,
        isRecurring: false,
    }))
const MAX_HOGS_SHOWN = 5
const TICK_MS = 3500
const ONLINE_WOBBLE = [0, 2, 3, 1, -1, -2, 0, 4, 2]

/** Moves the sample numbers a little on a timer, so the concept shows what "real time" would feel like. */
function useSampleTick(): number {
    const [tick, setTick] = useState(0)
    useEffect(() => {
        const id = window.setInterval(() => setTick((t) => t + 1), TICK_MS)
        return () => window.clearInterval(id)
    }, [])
    return tick
}

function LiveDot({ className = 'bg-brand-green' }: { className?: string }): JSX.Element {
    return (
        <span className="relative flex size-2.5 shrink-0" aria-hidden="true">
            <span className={`absolute inline-flex size-full animate-ping rounded-full opacity-75 ${className}`} />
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
    return (
        <span className="inline-flex items-center gap-1.5 rounded-sm bg-brand-coral px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-widest text-white">
            <span className="size-1.5 animate-pulse rounded-full bg-white" aria-hidden="true" />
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

function HogSeats({ hogs, speaker }: { hogs: number; speaker: number }): JSX.Element {
    const shown = Math.min(hogs, MAX_HOGS_SHOWN)
    return (
        <ul className="m-0 flex list-none items-center p-0 pl-1.5" aria-label={`${hogs} people in this channel`}>
            {Array.from({ length: shown }, (_, i) => {
                const isSpeaking = i === speaker % shown
                return (
                    <li
                        key={i}
                        className={`-ml-1.5 flex size-9 items-end justify-center overflow-hidden rounded-full border-2 border-white transition-shadow dark:border-dark ${
                            HOG_COLORS[i % HOG_COLORS.length]
                        } ${isSpeaking ? 'z-10 ring-2 ring-brand-green ring-offset-1' : ''}`}
                    >
                        <img src={HOG_IMAGE} alt="" className="size-7 object-contain" />
                    </li>
                )
            })}
            {hogs > MAX_HOGS_SHOWN && (
                <li className="-ml-1.5 flex size-9 items-center justify-center rounded-full border-2 border-white bg-accent text-xs font-bold dark:border-dark">
                    +{hogs - MAX_HOGS_SHOWN}
                </li>
            )}
        </ul>
    )
}

/** The next few scheduled sessions, for when nobody is in voice. Uses the real feed, and sample sessions when it fails. */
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

/** The next few sessions as rows: date and time, the name, and a sticker icon. */
function UpNext(): JSX.Element {
    const { sessions, status } = useDiscordSessions()
    const [nowMs] = useState(() => Date.now())
    const upNext = (status === 'loaded' ? sessions : sampleSessions(nowMs)).slice(0, UP_NEXT_COUNT)
    return (
        <ol className="m-0 flex list-none flex-col gap-2 p-0">
            {upNext.map((session) => {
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
    window.location.href = `webcal://${window.location.host}${CALENDAR_PATH}`
}

function Room({ hogs, tick }: { hogs: number; tick: number }): JSX.Element {
    const isLive = hogs > 0
    if (isLive) {
        return (
            <div className="flex flex-col overflow-hidden rounded-md border border-primary bg-primary">
                <div className={HAZARD_TAPE} aria-hidden="true" />
                <div className="flex items-center gap-3 border-b border-primary p-4">
                    <SevenSegment value={hogs} />
                    <div className="min-w-0 flex-1">
                        <p className="m-0 text-lg font-bold leading-tight">{hogs === 1 ? 'hog' : 'hogs'} coworking</p>
                        <p className="m-0 inline-flex items-center gap-1.5 text-sm text-secondary">
                            <IconCoffee className="size-4" />#{SAMPLE_ROOM.name}
                        </p>
                    </div>
                    <OnAirSign isLive />
                </div>
                <div className="flex flex-1 items-center gap-3 p-4">
                    <div className="min-w-0 flex-1">
                        <p className="m-0 text-sm font-semibold">{SAMPLE_ROOM.blurb}</p>
                        <div className="mt-3">
                            <HogSeats hogs={hogs} speaker={tick} />
                        </div>
                    </div>
                    <HedgehogRemoteWork size={72} className="shrink-0" />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-primary px-4 py-2.5">
                    <span className="text-sm font-bold">Drop in anytime. No invite needed.</span>
                    <OSButton
                        asLink
                        external
                        to={POSTHOG_DISCORD_INVITE_URL}
                        variant="primary"
                        size="sm"
                        icon={<IconMicrophone />}
                    >
                        Pull up a chair
                    </OSButton>
                </div>
            </div>
        )
    }
    return (
        <div className="flex flex-col gap-3 rounded-md border border-primary bg-primary p-4">
            <div className="flex items-center justify-between gap-2">
                <span className="inline-flex min-w-0 items-center gap-2 font-bold">
                    <IconCalendar className="size-5" />
                    Up next
                </span>
                <OnAirSign isLive={false} />
            </div>
            <p className="m-0 text-sm text-secondary">Nobody is in voice right now. Here's what's on the schedule.</p>
            <UpNext />
            <div className="mt-auto flex flex-wrap items-center justify-end gap-3 pt-1">
                <a href={CALENDAR_PATH} className="text-sm font-semibold text-primary hover:underline">
                    .ics file
                </a>
                <Button
                    size="sm"
                    appearance="outline"
                    icon={<IconCalendar className="size-4" />}
                    onClick={subscribeToCalendar}
                >
                    Subscribe
                </Button>
            </div>
        </div>
    )
}

function ServerCard({ online }: { online: number }): JSX.Element {
    return (
        <div className="flex flex-col overflow-hidden rounded-md border border-primary bg-primary">
            {/* The clip grows to fill any extra height, so the card never has empty space under the button. */}
            <div className="relative min-h-64 flex-1 overflow-hidden bg-dark">
                <video
                    autoPlay
                    loop
                    muted
                    playsInline
                    aria-label="Messages scrolling by in the PostHog Builders Discord"
                    className="absolute inset-0 size-full object-cover object-left-top"
                >
                    <source src={`${ACTIVITY_VIDEO}.mp4`} type="video/mp4" />
                    <source src={`${ACTIVITY_VIDEO}.webm`} type="video/webm" />
                </video>
            </div>
            <div className="-mt-7 flex flex-col gap-1.5 px-4 pb-4">
                <div className="relative z-10 flex aspect-square size-14 shrink-0 items-center justify-center self-start rounded-full border-4 border-white bg-white shadow-lg dark:border-dark">
                    <Logo layout="logomark" size={30} title="PostHog" />
                </div>
                <p className="m-0 mt-1 text-xs text-secondary">Discord server · Est. {SAMPLE_SERVER.established}</p>
                <h3 className="m-0 text-xl font-bold">
                    <span className="-mx-1 rounded-sm bg-brand-lemon/50 px-1 [box-decoration-break:clone]">
                        {SAMPLE_SERVER.name}
                    </span>
                </h3>
                <dl className="m-0 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                    <div className="flex items-center gap-1.5">
                        <LiveDot />
                        <dd className="m-0 font-bold tabular-nums">{online.toLocaleString('en-US')}</dd>
                        <dt className="text-secondary">online</dt>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <span className="size-2.5 rounded-full bg-current opacity-40" aria-hidden="true" />
                        <dd className="m-0 font-bold tabular-nums">{SAMPLE_SERVER.members.toLocaleString('en-US')}</dd>
                        <dt className="text-secondary">members</dt>
                    </div>
                </dl>
                <p className="m-0 text-sm text-secondary">
                    Where PostHog builders hang out. Share what you're shipping, find testers, and learn from other
                    builders.
                </p>
                <OSButton
                    asLink
                    external
                    to={POSTHOG_DISCORD_INVITE_URL}
                    variant="primary"
                    size="md"
                    width="full"
                    className="mt-1.5"
                >
                    Go to the server
                </OSButton>
            </div>
        </div>
    )
}

/** Concept: a live view of the Discord server (online count and the coworking voice channel), on sample data. */
export default function LiveOnDiscord(): JSX.Element {
    const tick = useSampleTick()
    const [preview, setPreview] = useState<PreviewState>('live')
    // A small, repeatable wobble so the count moves like a live number would.
    const online = SAMPLE_SERVER.online + ONLINE_WOBBLE[tick % ONLINE_WOBBLE.length]
    const hogs = preview === 'live' ? SAMPLE_ROOM.hogs : 0

    return (
        <section className="@container mb-12">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <h2 className="m-0 text-xl font-bold">Live on Discord</h2>
                    {/* TODO: Remove this badge when real data replaces the sample (see README, "Discord page: before launch"). */}
                    <Badge color="lemon" appearance="soft">
                        Sample data
                    </Badge>
                </div>
                <div className="flex items-center gap-2 text-sm text-secondary">
                    Preview
                    <ToggleGroup
                        title="Preview"
                        hideTitle
                        size="sm"
                        options={PREVIEW_OPTIONS}
                        value={preview}
                        onValueChange={(value) => setPreview(value as PreviewState)}
                    />
                </div>
            </div>
            {hogs > 0 && (
                <p className="m-0 mt-2 flex items-center gap-2 text-secondary">
                    <LiveDot className="bg-brand-coral" />
                    <span>
                        <strong className="text-primary">{hogs} hogs</strong> are in voice right now. Come say hi.
                    </span>
                </p>
            )}
            <div className="mt-4 grid gap-4 @3xl:grid-cols-[3fr_2fr]">
                <ServerCard online={online} />
                <Room hogs={hogs} tick={tick} />
            </div>
        </section>
    )
}
