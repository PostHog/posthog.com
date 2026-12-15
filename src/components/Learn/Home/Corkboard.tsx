import React, { useEffect, useRef, useState } from 'react'
import { navigate } from 'gatsby'
import qs from 'qs'
import useSWR from 'swr'
import Link from 'components/Link'
import { LOGO_SRC } from 'components/BuildMode/Masthead'
import Tape from 'components/PostsIndex/Tape'
import { IconDiscord } from 'components/OSIcons'
import { useUser } from 'hooks/useUser'
import { SQUEAK_HOST } from 'lib/strapi'
import { withLearnSidebar } from './LearnSidebar'
import { useApp } from '../../../context/App'
import './Show/show.css'

// The newsletter with the Learn sidebar. The flyer's link and its tear-off both go here.
const NEWSLETTER_URL = withLearnSidebar('/newsletter')

/*
 * The Learn with friends corkboard on the Learn home. Everything on it follows the Hoglitos illustration guide, like
 * the TV in the hero:
 * - One monoline: every outline is black (#000) and the same width, LINE.
 * - Flat colours, and no highlights.
 * - Shadows are black at 24% opacity (SHADOW), drawn on as flat shapes.
 * Paper colours are the `lighter` shades of @posthog/brand. See the README.
 */

/** The monoline width, in px. It matches the TV's lines at the size the hero shows it. */
const LINE = 1.5
const INK = 'border-[1.5px] border-black'
const SHADOW = 'rgba(0,0,0,0.24)'
/** The board's wood and cork, from the corkboard in the illustration guide's examples ("2025 looking back"). */
/**
 * The board's and pins' outline. The guide's board is drawn heavier than the pieces on it: 5.74px on a 1920px board,
 * which is 3px at the size the page shows the board.
 */
const BOARD_LINE = 3
const BOARD_INK = `border-[3px] border-black`
const WOOD = '#C58645'
const CORK = '#E39F5C'
/**
 * The cork's grain: the guide's board has Figma's monotone noise on it, in brown (#6D3C00) at up to 25%. Here it's an
 * SVG turbulence tile, so it costs one small background image.
 */
const CORK_GRAIN = `url("data:image/svg+xml,${encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='.75' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .43 0 0 0 0 .24 0 0 0 0 0 1.3 0 0 0 -.42'/></filter><rect width='100%' height='100%' filter='url(#g)'/></svg>"
)}")`

/**
 * The guide's pushpins: two outlined circles, the lighter one on top and the darker one behind it, down and to the
 * left, so the head reads as a cylinder, and a grey needle going into the cork. Colours from the guide's board.
 */
const PIN_COLORS = {
    blue: { top: '#4BA2FF', side: '#3B90F8' },
    red: { top: '#E4490E', side: '#C54210' },
    orange: { top: '#F2A444', side: '#E78625' },
    yellow: { top: '#FFD54A', side: '#F0B900' },
}

/** A pushpin, 47 by 45 in the guide's drawing, shown 20px wide: the head is the size of the old 16px pins. */
const PIN_WIDTH = 20
/** The guide's own outline, 5.74 in its drawing: the pins' lines match the board's. */
const PIN_STROKE = 5.74

function Pin({
    color,
    position = '-top-2 left-1/2 -translate-x-1/2',
}: {
    color: keyof typeof PIN_COLORS
    /** Where the pin goes in, as Tailwind position classes. By default, the middle of the top edge. */
    position?: string
}): JSX.Element {
    const { top, side } = PIN_COLORS[color]
    return (
        <svg
            aria-hidden="true"
            className={`absolute z-10 overflow-visible ${position}`}
            width={PIN_WIDTH}
            height={(PIN_WIDTH * 45) / 47}
            viewBox="0 0 47 45"
        >
            <path d="M10.5 31 L0 38" stroke="#C4C4C4" strokeWidth={PIN_STROKE} strokeLinecap="round" />
            <circle cx={19.5} cy={26.5} r={18.5} fill={side} stroke="#000" strokeWidth={PIN_STROKE} />
            <circle cx={28.5} cy={18.5} r={18.5} fill={top} stroke="#000" strokeWidth={PIN_STROKE} />
        </svg>
    )
}

/** A ticket's size, in px. Its lines are truncated, so the height is fixed. */
const TICKET_HEIGHT = 120
const TICKET_MAX_WIDTH = 364
const STUB_WIDTH = 72
const NOTCH_RADIUS = 9
const CORNER = 5
/** Coral from @posthog/brand: `lighter` for the paper, and the core colour, faint, for the stub. */
const TICKET_PAPER = '#FFB8BA'
const TICKET_STUB = 'rgba(255,71,77,0.22)'

/**
 * The outline of a ticket `width` wide: a rounded rectangle with a half circle cut out of the top and bottom edge,
 * where the stub tears off. Drawn as a vector path, so the cork shows through the notches in every browser.
 */
function ticketPath(width: number, height = TICKET_HEIGHT): string {
    const notchX = width - STUB_WIDTH
    const r = NOTCH_RADIUS
    const c = CORNER
    return [
        `M ${c} 0`,
        `H ${notchX - r}`,
        `A ${r} ${r} 0 0 0 ${notchX + r} 0`,
        `H ${width - c}`,
        `Q ${width} 0 ${width} ${c}`,
        `V ${height - c}`,
        `Q ${width} ${height} ${width - c} ${height}`,
        `H ${notchX + r}`,
        `A ${r} ${r} 0 0 0 ${notchX - r} ${height}`,
        `H ${c}`,
        `Q 0 ${height} 0 ${height - c}`,
        `V ${c}`,
        `Q 0 0 ${c} 0`,
        'Z',
    ].join(' ')
}

/** The width of an element, kept up to date as it resizes. */
function useWidth<T extends HTMLElement>(fallback: number): [React.RefObject<T>, number] {
    const ref = useRef<T>(null)
    const [width, setWidth] = useState(fallback)
    useEffect(() => {
        const element = ref.current
        if (!element || typeof ResizeObserver === 'undefined') return
        const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)))
        observer.observe(element)
        return () => observer.disconnect()
    }, [])
    return [ref, width]
}

/** The ticket's serial number. */
const TICKET_SERIAL = '318808'

/**
 * Builder events, as a roll ticket like the ones torn off at a raffle or a fair: "Admit one", a serial number, a
 * perforated stub, and a notch cut out at each end of the perforation. Like every piece on the board, it's a way
 * into its section: the whole ticket links to the events page.
 */
function EventTicket(): JSX.Element {
    const [ref, width] = useWidth<HTMLDivElement>(TICKET_MAX_WIDTH)
    const serial = TICKET_SERIAL
    const path = ticketPath(width)
    const clipId = `ticket-${serial}`
    const inset = LINE / 2
    return (
        // The wrapper is measured: the ticket's outline is drawn to its width.
        <div ref={ref} className="w-full" style={{ maxWidth: TICKET_MAX_WIDTH }}>
            <Link
                to={withLearnSidebar('/events')}
                aria-label="Builder events"
                className="relative flex w-full rotate-[2deg] !text-black !no-underline transition-transform duration-200 ease-out hover:-translate-y-1"
                style={{ height: TICKET_HEIGHT }}
            >
                <svg
                    aria-hidden="true"
                    className="absolute inset-0 overflow-visible"
                    width={width}
                    height={TICKET_HEIGHT}
                    viewBox={`0 0 ${width} ${TICKET_HEIGHT}`}
                >
                    <defs>
                        <clipPath id={clipId}>
                            <path d={path} />
                        </clipPath>
                    </defs>
                    {/* The shadow on the cork: the same shape, a little lower. */}
                    <path d={path} fill={SHADOW} transform="translate(0 4)" />
                    <path d={path} fill={TICKET_PAPER} />
                    <rect
                        x={width - STUB_WIDTH}
                        y="0"
                        width={STUB_WIDTH}
                        height={TICKET_HEIGHT}
                        fill={TICKET_STUB}
                        clipPath={`url(#${clipId})`}
                    />
                    {/* The perforation, between the notches. */}
                    <line
                        x1={width - STUB_WIDTH}
                        y1={NOTCH_RADIUS + 3}
                        x2={width - STUB_WIDTH}
                        y2={TICKET_HEIGHT - NOTCH_RADIUS - 3}
                        stroke="#000"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeDasharray="0 5"
                    />
                    {/* The outline, inset by half the line so it's all inside the ticket. */}
                    <path
                        d={ticketPath(width - LINE, TICKET_HEIGHT - LINE)}
                        transform={`translate(${inset} ${inset})`}
                        fill="none"
                        stroke="#000"
                        strokeWidth={LINE}
                        strokeLinejoin="round"
                    />
                </svg>
                <span className="relative flex min-w-0 flex-1 flex-col justify-center px-5">
                    <span className="flex items-baseline justify-between gap-2 text-[10px] font-bold uppercase tracking-[0.2em]">
                        <span>Admit one</span>
                        <span className="font-mono tracking-normal text-black/60">No. {serial}</span>
                    </span>
                    <span className="mt-1.5 truncate font-squeak text-2xl uppercase leading-[1.1]">Builder events</span>
                    <span className="mt-2 truncate text-[13px] font-bold uppercase leading-tight">
                        IRL, Discord, AMAs
                    </span>
                </span>
                <span className="relative flex shrink-0 items-center justify-center" style={{ width: STUB_WIDTH }}>
                    <span className="rotate-90 whitespace-nowrap font-squeak text-base uppercase">Admit one</span>
                </span>
                {/* Pinned at the top middle. */}
                <Pin color="blue" />
            </Link>
        </div>
    )
}

/** Lemon from @posthog/brand, `lighter`: sticky note paper. */
const STICKY_PAPER = '#FFEBA3'
const CURL = 14

/** The size of an element, kept up to date as it resizes. */
function useSize<T extends HTMLElement>(fallback: { width: number; height: number }) {
    const ref = useRef<T>(null)
    const [size, setSize] = useState(fallback)
    useEffect(() => {
        const element = ref.current
        if (!element || typeof ResizeObserver === 'undefined') return
        const observer = new ResizeObserver(([entry]) =>
            setSize({ width: Math.round(entry.contentRect.width), height: Math.round(entry.contentRect.height) })
        )
        observer.observe(element)
        return () => observer.disconnect()
    }, [])
    return [ref, size] as const
}

/**
 * The forum, advertised on a sticky note, with the layout of the Shipping & learning sticky notes:
 * a bold title and a short blurb, on square paper. Its bottom right corner curls up, so it reads as a sticky note. The paper is an
 * SVG path drawn to the note's size, like the ticket. Sticky notes stick on their own, so there's no pin.
 */
function ForumStickyNote(): JSX.Element {
    const [ref, { width: w, height: h }] = useSize<HTMLSpanElement>({ width: 173, height: 173 })
    const c = CURL
    // The paper, with the corner folded away along a diagonal.
    const paper = `M 0 0 H ${w} V ${h - c} L ${w - c} ${h} H 0 Z`
    // The curled corner: the fold, showing the back of the paper, bowed a little.
    const flap = `M ${w} ${h - c} L ${w - c} ${h} Q ${w - c - 1} ${h - c * 0.4} ${w - c * 0.8} ${h - c * 0.8} Q ${
        w - c * 0.4
    } ${h - c - 1} ${w} ${h - c} Z`
    return (
        <Link
            to="/community/forum"
            className="relative flex aspect-square w-[173px] shrink-0 rotate-[2deg] flex-col gap-2 p-3.5 !text-black !no-underline transition-transform duration-200 ease-out hover:-translate-y-1"
        >
            <span ref={ref} aria-hidden="true" className="absolute inset-0">
                <svg className="absolute inset-0 overflow-visible" width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
                    <path d={paper} fill={SHADOW} transform="translate(0 4)" />
                    <path d={paper} fill={STICKY_PAPER} stroke="#000" strokeWidth={LINE} strokeLinejoin="round" />
                    <path d={flap} fill={STICKY_PAPER} />
                    <path d={flap} fill={SHADOW} stroke="#000" strokeWidth={LINE} strokeLinejoin="round" />
                </svg>
            </span>
            {/* Handwritten, in the marker from the TV's tape label. */}
            <span className="relative text-lg leading-6" style={{ fontFamily: "'Permanent Marker', sans-serif" }}>
                Ask the forum
            </span>
            <span className="relative flex flex-col gap-[18px] text-[13px] leading-[18px] text-black/70">
                <span>Post questions about PostHog, your product, or what to build next.</span>
                <span>Talk with other users and the PostHog team.</span>
            </span>
        </Link>
    )
}

/** Build mode's brand, from the newsletter graphics in Figma: grid paper, its orange, and a peach highlight. */
const BUILD_MODE = {
    grid: '#DBEFF4',
    orange: '#F2490C',
    highlight: '#FFE1D2',
}
const FLYER_TABS = 6
const FLYER_TAB_WIDTH = 30
const FLYER_WIDTH = FLYER_TABS * FLYER_TAB_WIDTH
const FLYER_BODY = 190
const FLYER_TAB_LENGTH = 78
/** The ragged edge a torn tab leaves, as depths in px at 7 points across the tab, right to left. */
const TEAR = [0, 6, 2, 7, 3, 6, 1]
/** The far right tab: someone already took it, before you got here. */
const ALREADY_TORN = [FLYER_TABS - 1]
/** The order tabs come off in, one per click. */
const TEAR_ORDER = [2, 0, 4, 1, 3]
const TEAR_MS = 650

/**
 * The outline of the flyer: the sheet, then its tabs along the bottom, cut apart. A torn tab leaves a ragged stub.
 * The paper and its outline are one path, so an intact tab joins the sheet with no line between them.
 */
function flyerPath(torn: Set<number>): string {
    const points: string[] = [`M 0 0`, `H ${FLYER_WIDTH}`, `V ${FLYER_BODY}`]
    for (let tab = FLYER_TABS - 1; tab >= 0; tab--) {
        const left = tab * FLYER_TAB_WIDTH
        const right = left + FLYER_TAB_WIDTH
        if (torn.has(tab)) {
            const ragged = TEAR.map(
                (depth, step) => `L ${right - (step * FLYER_TAB_WIDTH) / 6} ${FLYER_BODY + 2 + depth}`
            )
            points.push(...ragged, `L ${left} ${FLYER_BODY}`)
        } else {
            points.push(`L ${right} ${FLYER_BODY + FLYER_TAB_LENGTH}`, `H ${left}`, `V ${FLYER_BODY}`)
        }
    }
    points.push('Z')
    return points.join(' ')
}

/** A torn-off tab on its own: ragged at the top, where it tore. Drawn at the origin. */
function tornTabPath(): string {
    const top = TEAR.map(
        (depth, step) => `${step ? 'L' : 'M'} ${FLYER_TAB_WIDTH - (step * FLYER_TAB_WIDTH) / 6} ${2 + depth}`
    )
    return [...top, `L 0 ${FLYER_TAB_LENGTH}`, `H ${FLYER_TAB_WIDTH}`, 'Z'].join(' ')
}

/** What each tab says: where to go, like the phone number on a real tear-off flyer. */
const TAB_LABEL = '/newsletter'

const TAB_TEXT = {
    x: 0,
    y: 4,
    fontSize: 10,
    fontWeight: 700,
    fill: '#000',
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
}

/** The tab that was just torn off: it gives a little, then drops and fades. Paper only, so no bounce. */
function FallingTab({ tab }: { tab: number }): JSX.Element {
    const ref = useRef<SVGSVGElement>(null)
    useEffect(() => {
        const lean = tab % 2 ? 1 : -1
        ref.current?.animate(
            [
                { transform: 'translate(0, 0) rotate(0deg)', opacity: 1 },
                { transform: `translate(0, 5px) rotate(${2 * lean}deg)`, opacity: 1, offset: 0.25 },
                { transform: `translate(${10 * lean}px, 150px) rotate(${16 * lean}deg)`, opacity: 0 },
            ],
            { duration: TEAR_MS, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' }
        )
    }, [tab])
    const path = tornTabPath()
    return (
        <svg
            ref={ref}
            aria-hidden="true"
            className="pointer-events-none absolute overflow-visible"
            style={{ left: tab * FLYER_TAB_WIDTH, top: FLYER_BODY, transformOrigin: '50% 0' }}
            width={FLYER_TAB_WIDTH}
            height={FLYER_TAB_LENGTH}
        >
            <path d={path} fill="#fff" />
            <path d={path} fill="url(#build-mode-grid)" />
            <path d={path} fill="none" stroke="#000" strokeWidth={LINE} strokeLinejoin="round" />
            <g transform={`translate(${FLYER_TAB_WIDTH / 2} 8) rotate(90)`}>
                <text {...TAB_TEXT}>{TAB_LABEL}</text>
            </g>
        </svg>
    )
}

/**
 * Build mode, the newsletter, as a tear-off flyer: grid paper and the orange badge from Build mode's brand, drawn
 * in the illustration style. Clicking it tears off a tab, then opens /newsletter. A click with a modifier key, or
 * with reduced motion on, opens it straight away.
 */
function BuildModeFlyer(): JSX.Element {
    const [torn, setTorn] = useState<Set<number>>(new Set(ALREADY_TORN))
    const [falling, setFalling] = useState<number | null>(null)
    const path = flyerPath(torn)

    const tearOff = (event: React.MouseEvent) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
        if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
        const next = TEAR_ORDER.find((tab) => !torn.has(tab))
        if (next === undefined || falling !== null) return
        event.preventDefault()
        setTorn(new Set(torn).add(next))
        setFalling(next)
        window.setTimeout(() => navigate(NEWSLETTER_URL), TEAR_MS)
    }

    return (
        <Link
            to={NEWSLETTER_URL}
            onClick={tearOff}
            aria-label="Build mode, the PostHog newsletter"
            className="relative block shrink-0 -rotate-[1.5deg] !text-black !no-underline transition-transform duration-200 ease-out hover:-translate-y-1"
            style={{ width: FLYER_WIDTH, height: FLYER_BODY + FLYER_TAB_LENGTH }}
        >
            <svg
                aria-hidden="true"
                className="absolute inset-0 overflow-visible"
                width={FLYER_WIDTH}
                height={FLYER_BODY + FLYER_TAB_LENGTH}
            >
                <defs>
                    <pattern id="build-mode-grid" width="12" height="12" patternUnits="userSpaceOnUse">
                        <path d="M 12 0 H 0 V 12" fill="none" stroke={BUILD_MODE.grid} strokeWidth="1" />
                    </pattern>
                </defs>
                <path d={path} fill={SHADOW} transform="translate(0 4)" />
                <path d={path} fill="#fff" />
                <path d={path} fill="url(#build-mode-grid)" />
                <path d={path} fill="none" stroke="#000" strokeWidth={LINE} strokeLinejoin="round" />
                {Array.from({ length: FLYER_TABS }, (_, tab) =>
                    torn.has(tab) ? null : (
                        <g
                            key={tab}
                            transform={`translate(${tab * FLYER_TAB_WIDTH + FLYER_TAB_WIDTH / 2} ${
                                FLYER_BODY + 8
                            }) rotate(90)`}
                        >
                            <text {...TAB_TEXT}>{TAB_LABEL}</text>
                        </g>
                    )
                )}
            </svg>
            {falling !== null && <FallingTab tab={falling} />}
            {/* Taped at the top right corner, with the tape from /newsletter: it hangs from there, so it tips down to the left. */}
            <Tape className="absolute -right-5 top-1 z-10 w-16 rotate-[40deg]" />
            <span className="relative flex flex-col items-start gap-3 p-4" style={{ height: FLYER_BODY }}>
                {/* The real Build mode logo, as on /newsletter. The link is labelled, so the image has no alt. */}
                <img src={LOGO_SRC} alt="" className="h-auto w-24" />
                <span className="text-[22px] font-bold leading-[1.15] tracking-tight">
                    {/* The tagline from /newsletter, with the same highlight. */}
                    Tools, tactics, and taste for{' '}
                    <span
                        className="box-decoration-clone rounded-[3px] px-1"
                        style={{ backgroundColor: BUILD_MODE.highlight, color: BUILD_MODE.orange }}
                    >
                        product builders
                    </span>
                </span>
            </span>
        </Link>
    )
}

/** Teal from @posthog/brand: `lighter` for the coupon's paper. */
const COUPON_PAPER = '#B2F0E0'
/**
 * A real Code 128 barcode (code set B) for "POSTHOG", from start code to stop code, as run lengths in modules:
 * bar, space, bar, space… It scans. Generated with python-barcode, and checked by decoding a render with zxing.
 */
const BARCODE_TEXT = 'POSTHOG'
const BARCODE_RUNS = [
    2, 1, 1, 2, 1, 4, 3, 1, 3, 1, 2, 1, 1, 3, 3, 1, 2, 1, 2, 1, 3, 1, 1, 3, 2, 1, 3, 3, 1, 1, 2, 3, 1, 1, 1, 3, 1, 3, 3,
    1, 2, 1, 2, 1, 1, 3, 1, 3, 3, 1, 2, 1, 3, 1, 2, 3, 3, 1, 1, 1, 2,
]
/** Code 128 needs a quiet zone of at least 10 modules on each side. */
const QUIET_ZONE = 10

/** The coupon's barcode, one module per px, with its text under it. */
function Barcode(): JSX.Element {
    let x = QUIET_ZONE
    const bars = BARCODE_RUNS.map((width, index) => {
        const bar = index % 2 ? null : <rect key={index} x={x} y={0} width={width} height={20} fill="#000" />
        x += width
        return bar
    })
    const width = x + QUIET_ZONE
    return (
        <span className="flex flex-col items-center" aria-hidden="true">
            <svg width={width} height={20} viewBox={`0 0 ${width} 20`} shapeRendering="crispEdges">
                {bars}
            </svg>
            <span className="font-mono text-[8px] leading-none tracking-[0.3em]">{BARCODE_TEXT}</span>
        </span>
    )
}

/**
 * The startup program, as a coupon clipped from a paper: a dashed cutting line with scissors on it, the value, the
 * offer, its real fine print (from /startups), and a barcode. Pinned up, and drawn with the board's line and shadow.
 */
function StartupCoupon(): JSX.Element {
    return (
        <Link
            to={withLearnSidebar('/startups')}
            aria-label="Startup program: $50,000 in PostHog credits"
            className="relative block w-[19rem] shrink-0 -rotate-[2deg] !text-black !no-underline transition-transform duration-200 ease-out hover:-translate-y-1"
        >
            <span
                className={`relative block rounded-[3px] p-1.5 ${INK}`}
                style={{ backgroundColor: COUPON_PAPER, boxShadow: `0 4px 0 ${SHADOW}` }}
            >
                {/* The cutting line, with the scissors on it. */}
                <span className="relative flex rounded-[2px] border-[1.5px] border-dashed border-black">
                    <span
                        aria-hidden="true"
                        className="absolute -top-[9px] left-5 px-0.5 text-sm leading-none"
                        style={{ backgroundColor: COUPON_PAPER }}
                    >
                        ✂&#xFE0E;
                    </span>
                    <span className="flex w-24 shrink-0 flex-col items-center justify-center border-r-[1.5px] border-dashed border-black px-2 py-3 text-center">
                        <span className="text-[9px] font-bold uppercase tracking-[0.15em]">Worth</span>
                        <span className="font-squeak text-[1.65rem] uppercase leading-none">$50k</span>
                        <span className="text-[9px] font-bold uppercase leading-tight tracking-[0.15em]">
                            in credits
                        </span>
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-1 px-3 py-2.5">
                        <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-black/60">
                            Startup program
                        </span>
                        <span className="font-squeak text-base uppercase leading-[1.05]">
                            $50,000 of PostHog for 12 months
                        </span>
                        <span className="text-[8px] leading-tight text-black/70">
                            Companies under 2 years old that have raised under $5m. One per founder.
                        </span>
                        <span className="-ml-2.5 mt-1">
                            <Barcode />
                        </span>
                    </span>
                </span>
            </span>
            <Pin color="red" />
        </Link>
    )
}

/** Newsprint: off-white, a little warm. */
const NEWSPRINT = '#F4EFDF'
const SERIF = 'Georgia, "Times New Roman", serif'

/**
 * The outline of a clipping `w` by `h`, cut out with scissors: straight-ish edges that wander a px or two, and
 * corners that aren't quite square.
 */
function clippingPath(w: number, h: number): string {
    return [
        `M 1 2`,
        `L ${w * 0.35} 0`,
        `L ${w * 0.7} 1.5`,
        `L ${w - 1} 0`,
        `L ${w} ${h * 0.4}`,
        `L ${w - 1.5} ${h * 0.75}`,
        `L ${w} ${h - 1}`,
        `L ${w * 0.6} ${h}`,
        `L ${w * 0.25} ${h - 1.5}`,
        `L 0 ${h}`,
        `L 1.5 ${h * 0.55}`,
        'Z',
    ].join(' ')
}

/**
 * The Discord, as a personals ad clipped from a newspaper's classifieds: newsprint, serif type, and edges cut with
 * scissors. Taped up, and drawn with the board's line and shadow. The whole clipping links to the Learn Discord page,
 * which has the invite.
 */
function HelpWantedAd(): JSX.Element {
    const [ref, { width: w, height: h }] = useSize<HTMLSpanElement>({ width: 208, height: 220 })
    const path = clippingPath(w, h)
    return (
        <Link
            to="/community/discord"
            aria-label="Personals: lonely hog seeks builders. The PostHog Discord"
            className="relative flex w-52 shrink-0 rotate-[2.5deg] flex-col px-4 pb-4 pt-3 !text-black !no-underline transition-transform duration-200 ease-out hover:-translate-y-1"
            style={{ fontFamily: SERIF }}
        >
            <span ref={ref} aria-hidden="true" className="absolute inset-0">
                <svg className="absolute inset-0 overflow-visible" width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
                    <path d={path} fill={SHADOW} transform="translate(0 4)" />
                    <path d={path} fill={NEWSPRINT} stroke="#000" strokeWidth={LINE} strokeLinejoin="round" />
                </svg>
            </span>
            <span className="relative block border-b-[3px] border-double border-black pb-1 text-center text-[10px] font-bold uppercase tracking-[0.3em]">
                Personals
            </span>
            <span className="relative mt-2 block text-center text-[1.35rem] font-black uppercase leading-[1.05] tracking-tight">
                Lonely hog seeks builders
            </span>
            <span className="relative mt-3 block text-[13px] leading-snug">Must be locked in and ready to ship.</span>
            {/* Where to find them: the Discord logo, the site's own icon, inked like the rest of the board. */}
            <span className="relative mt-3 flex items-center gap-1.5 text-[13px] font-bold">
                <IconDiscord className="size-5 shrink-0" fill="none" stroke="#000" strokeWidth={1.5} />
                PostHog Discord
            </span>
            {/* Taped at the top, with the tape from /newsletter. */}
            <Tape className="absolute -top-3 left-1/2 z-10 w-16 -translate-x-1/2 -rotate-[4deg]" />
        </Link>
    )
}

/** Cobalt from @posthog/brand: the pennant is one colour of felt. */
const PENNANT_FELT = '#0457FF'
const PENNANT_WIDTH = 300
const PENNANT_HEIGHT = 96
/** The white binding along the wide end, and how far the ribbon ties trail off it. */
const BINDING = 7
const TIES = 24

/** One ribbon tie: a thin strip from the binding out to the left, at an angle. */
function tiePath(y: number, rise: number): string {
    const end = 0
    const start = TIES
    return `M ${start} ${y - 2.5} L ${end} ${y - 2.5 + rise} L ${end + 1} ${y + 2.5 + rise} L ${start} ${y + 2.5} Z`
}

/**
 * PostHog on campus, as a felt college pennant: one colour of felt with big white lettering, a white binding along
 * the wide end, and a pair of ribbon ties at the top and bottom of the binding. Drawn with the board's line and
 * shadow. The whole pennant links to /students with the Learn sidebar.
 */
function CampusPennant(): JSX.Element {
    const w = PENNANT_WIDTH
    const h = PENNANT_HEIGHT
    const left = TIES + BINDING
    const felt = `M ${left} 0 L ${TIES + w} ${h / 2} L ${left} ${h} Z`
    const binding = `M ${TIES} -3 H ${left} V ${h + 3} H ${TIES} Z`
    const ties = [tiePath(h * 0.18, -5), tiePath(h * 0.18, 4), tiePath(h * 0.82, -4), tiePath(h * 0.82, 5)]
    const ink = { stroke: '#000', strokeWidth: LINE, strokeLinejoin: 'round' as const }
    return (
        <Link
            to={withLearnSidebar('/students')}
            aria-label="PostHog on campus"
            className="relative block shrink-0 -rotate-[4deg] !no-underline transition-transform duration-200 ease-out hover:-translate-y-1"
            style={{ width: TIES + w, height: h }}
        >
            <svg aria-hidden="true" className="absolute inset-0 overflow-visible" width={TIES + w} height={h}>
                <g transform="translate(0 4)" fill={SHADOW}>
                    <path d={felt} />
                    <path d={binding} />
                </g>
                {ties.map((d, index) => (
                    <path key={index} d={d} fill="#fff" {...ink} />
                ))}
                <path d={felt} fill={PENNANT_FELT} {...ink} />
                <path d={binding} fill="#fff" {...ink} />
                <text
                    x={left + 10}
                    y={h / 2 + 8}
                    fill="#fff"
                    fontFamily="Squeak, sans-serif"
                    fontSize="23"
                    letterSpacing="0.02em"
                    textLength={w * 0.64}
                    lengthAdjust="spacingAndGlyphs"
                >
                    POSTHOG STUDENTS
                </text>
            </svg>
        </Link>
    )
}

/** The Hogpatch map's colours, from @posthog/brand and the site: light accent grey land, lime park, blue bay, coral. */
const MAP = { land: '#E5E7E0', park: '#D8EE96', water: '#A1D3F7', pin: '#FF474D', scribble: '#FF474D' }
const MAP_WIDTH = 200
const MAP_HEIGHT = 153
/** The map is drawn in a 300 by 230 grid, then scaled to MAP_WIDTH by MAP_HEIGHT. */
const MAP_GRID = { w: 300, h: 230 }
/** The streets around Hogpatch, simplified: centre line and width, in map grid units. */
const MAP_STREETS = {
    northSouth: [
        { at: 38, width: 10 },
        { at: 100, width: 10 },
        { at: 160, width: 14 },
        { at: 222, width: 10 },
    ],
    eastWest: [
        { at: 42, width: 10 },
        { at: 104, width: 10 },
    ],
}
const HOGPATCH = { x: 144, y: 150 }
/** The label's tag, wide enough for room on both sides of HOGPATCH, in map grid units. */
const MAP_LABEL_WIDTH = 92
/** The monoline, in map grid units, so it draws at LINE px once the map is scaled to MAP_WIDTH. */
const MAP_LINE = (LINE * MAP_GRID.w) / MAP_WIDTH
/**
 * The pin, its label, and the scribble are drawn 15% bigger than the map around them, grown from their shared
 * middle (MARKER_CENTER, in map grid units) so the label stays on land. Their lines are divided by the same amount,
 * so they keep the monoline.
 */
const MARKER_SCALE = 1.15
const MARKER_CENTER = { x: 191, y: 133 }
const MARKER_LINE = MAP_LINE / MARKER_SCALE

/** The blocks between streets, as [start, end] spans along one axis, in map grid units. */
function blockSpans(streets: { at: number; width: number }[], end: number): [number, number][] {
    const spans: [number, number][] = []
    let start = -20
    for (const { at, width } of streets) {
        spans.push([start, at - width / 2])
        start = at + width / 2
    }
    spans.push([start, end + 20])
    return spans
}

/**
 * A loop drawn by hand: an ellipse that wobbles and overshoots where it started, like the circle `RoughAnnotation`
 * draws with rough-notation. `seed` makes each loop wobble differently, and always the same way.
 */
function scribbleLoop(cx: number, cy: number, rx: number, ry: number, seed: number): string {
    const steps = 40
    const turns = 1.12
    const start = -2.4 + seed * 0.7
    const points: string[] = []
    for (let step = 0; step <= steps; step++) {
        const angle = start + (step / steps) * turns * Math.PI * 2
        const wobble = 1 + 0.06 * Math.sin(angle * 3 + seed * 2.1) + 0.03 * Math.sin(angle * 5 + seed)
        const drift = (step / steps) * 3 * (seed % 2 ? 1 : -1)
        const x = cx + Math.cos(angle) * rx * wobble + drift
        const y = cy + Math.sin(angle) * ry * wobble
        points.push(`${step ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`)
    }
    return points.join(' ')
}

/**
 * Hogpatch, as a map clipping pinned to the board: the streets around it drawn as city blocks (so the roads are the
 * white gaps), the bay, a park, and one pin with its label. A coral scribble circles it, in the handwriting style
 * of the site's `RoughAnnotation` (rough-notation's circle: two loops, a 2px stroke). It stays put, with no animation. No street names, no landmarks. The whole map links to /hogpatch with the Learn sidebar.
 */
function HogpatchMap(): JSX.Element {
    const { w, h } = MAP_GRID
    const { x: px, y: py } = HOGPATCH
    const pin = `M ${px} ${py} C ${px - 4} ${py - 8} ${px - 11} ${py - 13} ${px - 11} ${py - 21} A 11 11 0 1 1 ${
        px + 11
    } ${py - 21} C ${px + 11} ${py - 13} ${px + 4} ${py - 8} ${px} ${py} Z`
    const shore = `M 262 -2 C 250 60 270 120 258 ${h + 2}`
    const blocks = blockSpans(MAP_STREETS.northSouth, w).flatMap(([x0, x1]) =>
        blockSpans(MAP_STREETS.eastWest, h).map(([y0, y1]) => ({ x0, x1, y0, y1, isPark: x0 < 0 && y0 > 100 }))
    )
    const loops = [scribbleLoop(192, 128, 72, 30, 1), scribbleLoop(192, 128, 74, 28, 2)]
    return (
        <Link
            to={withLearnSidebar('/hogpatch')}
            aria-label="Hogpatch, the PostHog hacker house in San Francisco"
            className="relative block -rotate-[2deg] transition-transform duration-200 ease-out hover:-translate-y-1"
            style={{ width: MAP_WIDTH, height: MAP_HEIGHT }}
        >
            <svg
                aria-hidden="true"
                className="absolute inset-0 overflow-visible"
                width={MAP_WIDTH}
                height={MAP_HEIGHT}
                viewBox={`0 0 ${w} ${h}`}
            >
                <defs>
                    <clipPath id="hogpatch-map-paper">
                        <rect x={0} y={0} width={w} height={h} />
                    </clipPath>
                    <clipPath id="hogpatch-map-pin">
                        <path d={pin} />
                    </clipPath>
                </defs>
                <rect x={0} y={5} width={w} height={h} fill={SHADOW} />
                <g clipPath="url(#hogpatch-map-paper)">
                    <rect x={0} y={0} width={w} height={h} fill="#fff" />
                    {blocks.map(({ x0, x1, y0, y1, isPark }) => (
                        <g key={`${x0},${y0}`}>
                            <rect
                                x={x0}
                                y={y0}
                                width={x1 - x0}
                                height={y1 - y0}
                                rx={3}
                                fill={isPark ? MAP.park : MAP.land}
                                stroke="#000"
                                strokeWidth={MAP_LINE}
                            />
                            {/* The drawn-on shadow along each block's bottom edge. */}
                            <rect
                                x={x0 + 1}
                                y={y1 - 5}
                                width={Math.max(x1 - x0 - 2, 0)}
                                height={4}
                                rx={2}
                                fill={SHADOW}
                            />
                        </g>
                    ))}
                    <path
                        d={`${shore} L ${w + 2} ${h + 2} L ${w + 2} -2 Z`}
                        fill={MAP.water}
                        stroke="#000"
                        strokeWidth={MAP_LINE}
                    />
                    <path d={shore} fill="none" stroke={SHADOW} strokeWidth={5} transform="translate(4 0)" />
                    <g
                        transform={`translate(${MARKER_CENTER.x} ${
                            MARKER_CENTER.y
                        }) scale(${MARKER_SCALE}) translate(${-MARKER_CENTER.x} ${-MARKER_CENTER.y})`}
                    >
                        <ellipse cx={px} cy={py + 1} rx={7} ry={2.5} fill={SHADOW} />
                        <path d={pin} fill={MAP.pin} />
                        <rect
                            x={px + 2}
                            y={py - 34}
                            width={12}
                            height={36}
                            fill={SHADOW}
                            clipPath="url(#hogpatch-map-pin)"
                        />
                        <path d={pin} fill="none" stroke="#000" strokeWidth={MARKER_LINE} strokeLinejoin="round" />
                        <circle cx={px} cy={py - 21} r={4} fill="#fff" stroke="#000" strokeWidth={MARKER_LINE} />
                        <g transform={`translate(${px + 14} ${py - 34})`}>
                            <rect y={3} width={MAP_LABEL_WIDTH} height={20} rx={3} fill={SHADOW} />
                            <rect
                                width={MAP_LABEL_WIDTH}
                                height={20}
                                rx={3}
                                fill="#fff"
                                stroke="#000"
                                strokeWidth={MARKER_LINE}
                            />
                            <text
                                x={MAP_LABEL_WIDTH / 2}
                                y={14.5}
                                textAnchor="middle"
                                fontFamily="Squeak, sans-serif"
                                fontWeight={700}
                                fontSize={13}
                                fill="#000"
                            >
                                HOGPATCH
                            </text>
                        </g>
                        {/* The scribble, drawn by hand around the pin and its label. */}
                        {loops.map((d, index) => (
                            <path
                                key={index}
                                d={d}
                                fill="none"
                                stroke={MAP.scribble}
                                strokeWidth={(2 * MAP_GRID.w) / MAP_WIDTH / MARKER_SCALE}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        ))}
                    </g>
                </g>
                <rect x={0} y={0} width={w} height={h} fill="none" stroke="#000" strokeWidth={MAP_LINE} />
            </svg>
            <Pin color="blue" />
        </Link>
    )
}

/** The sign's size, in px: a strip of paper cut by hand, so its edges wander a little. */
const SIGN = { w: 236, h: 58 }
const SIGN_PATH = `M 2 3 L ${SIGN.w * 0.3} 0 L ${SIGN.w * 0.62} 2 L ${SIGN.w - 2} 0 L ${SIGN.w} ${SIGN.h * 0.45} L ${
    SIGN.w - 2
} ${SIGN.h} L ${SIGN.w * 0.55} ${SIGN.h - 2} L ${SIGN.w * 0.2} ${SIGN.h} L 0 ${SIGN.h - 1} L 2 ${SIGN.h * 0.5} Z`

/** The board's title, handwritten on a strip of white paper with a yellow pin, like a sign on a real community board. */
function CommunitySign(): JSX.Element {
    return (
        <h2 className="relative m-0 -rotate-[1.5deg]" style={{ width: SIGN.w, height: SIGN.h }}>
            <svg aria-hidden="true" className="absolute inset-0 overflow-visible" width={SIGN.w} height={SIGN.h}>
                <path d={SIGN_PATH} fill={SHADOW} transform="translate(0 4)" />
                <path d={SIGN_PATH} fill="#fff" stroke="#000" strokeWidth={LINE} strokeLinejoin="round" />
            </svg>
            <span
                className="relative flex h-full items-center justify-center pt-0.5 text-[34px] font-normal leading-none !text-black"
                style={{ fontFamily: "'Permanent Marker', sans-serif" }}
            >
                Community
            </span>
            <Pin color="yellow" />
        </h2>
    )
}

/** Corn blue from @posthog/brand, `lighter`: the checklist's paper. The pad under it is the same paper, 8% darker. */
const CHECKLIST_PAPER = '#ABE1F2'
const CHECKLIST_PAD = '#9DCFDE'
/** Coral from @posthog/brand, `darker`: the red marker that ticks the boxes and says hello. */
const MARKER_RED = '#F00008'
const CHECKLIST_WIDTH = 305

/**
 * Whether a profile has posted or replied in the forum. One row is enough: the count comes back with it. Nothing is
 * fetched until there's a profile to ask about.
 */
function useHasForumActivity(profileId?: number): boolean {
    const query = qs.stringify(
        {
            pagination: { limit: 1 },
            fields: ['id'],
            filters: {
                $or: [{ profile: { id: { $eq: profileId } } }, { replies: { profile: { id: { $eq: profileId } } } }],
            },
        },
        { encodeValuesOnly: true }
    )
    const { data } = useSWR<{ meta?: { pagination?: { total?: number } } }>(
        profileId ? `${SQUEAK_HOST}/api/questions?${query}` : null,
        (url: string) => fetch(url).then((response) => response.json()),
        { revalidateOnFocus: false }
    )
    return (data?.meta?.pagination?.total ?? 0) > 0
}

/** A checkbox, ticked in red marker when the step is done. */
function Checkbox({ isDone }: { isDone: boolean }): JSX.Element {
    return (
        <svg aria-hidden="true" className="mt-1 shrink-0 overflow-visible" width={16} height={16} viewBox="0 0 16 16">
            <rect x="1.25" y="2.25" width="12.5" height="12.5" rx="1" fill="none" stroke="#000" strokeWidth={LINE} />
            {isDone && (
                <path
                    d="M3 8.6 L6.8 12.6 L15.6 1"
                    fill="none"
                    stroke={MARKER_RED}
                    strokeWidth={3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            )}
        </svg>
    )
}

/**
 * The steps into the community, as a to-do list on a notepad hanging off the bottom of the board. It reads the
 * signed-in profile: visiting PostHog.com is always done, the profile is done once someone is signed in, the forum
 * once they've posted or replied there, and Discord once it's connected to their profile. Signed in, it says
 * hi by first name in red marker. Until it's done, creating a profile is a button that opens sign in. The forum and
 * the Discord steps aren't links: the sticky note and the personals ad on the board already are.
 */
function CommunityChecklist(): JSX.Element {
    const { user } = useUser()
    const { openSignIn } = useApp()
    const profile = user?.profile
    const hasPosted = useHasForumActivity(profile?.id)
    const steps: { label: string; isDone: boolean; onClick?: () => void; hello?: string }[] = [
        { label: 'Visit PostHog.com', isDone: true },
        {
            label: 'Create community profile',
            isDone: !!user,
            onClick: () => openSignIn(),
            hello: profile?.firstName ? `Hi ${profile.firstName}!` : undefined,
        },
        { label: 'Post in the forum', isDone: hasPosted },
        { label: 'Connect Discord', isDone: !!profile?.discordId },
    ]
    const marker = { fontFamily: "'Permanent Marker', sans-serif" }
    return (
        <div className="relative -rotate-[0.5deg] !text-black" style={{ width: CHECKLIST_WIDTH + 4 }}>
            {/* The pad: the next sheet, peeking out behind. */}
            <div
                aria-hidden="true"
                className={`absolute inset-0 left-1 top-1 ${INK}`}
                style={{ backgroundColor: CHECKLIST_PAD, boxShadow: `0 4px 0 ${SHADOW}` }}
            />
            <ul
                aria-label="Join the PostHog community"
                className={`relative m-0 flex list-none flex-col gap-1.5 px-[22px] py-[26px] ${INK}`}
                style={{ width: CHECKLIST_WIDTH, backgroundColor: CHECKLIST_PAPER }}
            >
                {steps.map(({ label, isDone, onClick, hello }) => {
                    const row = (
                        <>
                            <Checkbox isDone={isDone} />
                            <span className="flex min-w-0 flex-col gap-0.5" style={marker}>
                                <span className="text-[18px] leading-6 group-hover:underline">{label}</span>
                                {isDone && hello && (
                                    <span
                                        className="rotate-[-3deg] self-start text-[18.5px] leading-[27px]"
                                        style={{ color: MARKER_RED }}
                                    >
                                        {hello}
                                    </span>
                                )}
                            </span>
                            <span className="sr-only">{isDone ? '(done)' : '(to do)'}</span>
                        </>
                    )
                    return (
                        <li key={label} className="m-0 border-b border-black/45 pb-[3px] pt-2">
                            {/* A step to do is one button, checkbox and words, so the whole step takes the pointer. */}
                            {!isDone && onClick ? (
                                <button
                                    type="button"
                                    onClick={onClick}
                                    className="group flex w-full cursor-pointer gap-2.5 text-left !text-black"
                                >
                                    {row}
                                </button>
                            ) : (
                                <span className="flex gap-2.5">{row}</span>
                            )}
                        </li>
                    )
                })}
            </ul>
            <Pin color="orange" />
        </div>
    )
}

/** The width the board's arrangement is laid out at, in px, before it's scaled to the board. */
const DESIGN_WIDTH = 820
/**
 * Where each piece goes in the arrangement, in px at DESIGN_WIDTH: x and y of its top left corner, from the
 * "Corkboard – Community" design in the Learn platform Figma file. The sign sits at the top. Pieces later on the
 * board sit on top: the map on the pennant, the sticky note on the map's edge, and the ticket on the coupon's edge.
 * Nothing covers what another piece says. There's one of each piece: each is a way into its section of the site. The
 * checklist hangs off the bottom of the board, so its place is below the arrangement.
 */
const PLACES = {
    sign: { x: 261, y: -3 },
    pennant: { x: 8, y: 58 },
    map: { x: 149, y: 140 },
    sticky: { x: 1, y: 238 },
    coupon: { x: 149, y: 373 },
    ticket: { x: 455, y: 400 },
    flyer: { x: 391, y: 82 },
    ad: { x: 604, y: 93 },
    checklist: { x: 273, y: 555 },
}
/** Pieces drawn 10% bigger than their own size: everything but the sign, the ticket, and the checklist. */
const PIECE_SCALE = 1.1
const SCALED_PIECES: PieceId[] = ['pennant', 'map', 'sticky', 'coupon', 'flyer', 'ad']
/** The arrangement's height, in px at DESIGN_WIDTH, without the checklist hanging below it. */
const DESIGN_HEIGHT = 628
/**
 * How far the checklist hangs below the board, in px at DESIGN_WIDTH: taller when signed in, with the hello under
 * the profile step. The page leaves exactly that much room under the board.
 */
const CHECKLIST_OVERHANG = { signedOut: 105, withHello: 140 }

/**
 * The frame around the arrangement, in px on each axis: the wood (16px and its outline each side) and the cork (24px
 * and its outline each side).
 */
const FRAME_CHROME = 2 * (BOARD_LINE + 16 + BOARD_LINE + 24)
/**
 * The frame, like the guide's board: square outside, the cork inside it slightly rounded, with the wood about 1.5%
 * of the board's width. In px, at the size the page shows it.
 */
const CORK_RADIUS = 5

/** Boards narrower than this, in px, stack the pieces instead of scaling the arrangement down. */
const STACK_BELOW = 480

type PieceId = keyof typeof PLACES

/**
 * Arrange mode, for designing the layout: in development, add `?arrange` to the URL to drag the pieces around the
 * real board, then copy the layout it shows and paste it into PLACES. Never on in production.
 */
function useArrangeMode(): boolean {
    const [isArranging, setIsArranging] = useState(false)
    useEffect(() => {
        if (process.env.NODE_ENV !== 'development') return
        setIsArranging(new URLSearchParams(window.location.search).has('arrange'))
    }, [])
    return isArranging
}

export default function Corkboard(): JSX.Element {
    // The checklist says hi by first name when signed in, which makes it a line taller.
    const { user } = useUser()
    const overhang = user?.profile?.firstName ? CHECKLIST_OVERHANG.withHello : CHECKLIST_OVERHANG.signedOut
    const designHeight = DESIGN_HEIGHT
    // The board is one fixed arrangement, laid out at DESIGN_WIDTH and scaled to the board's full width, so zooming
    // or resizing scales everything together and nothing moves. Narrower than STACK_BELOW, the pieces stack instead.
    const [wrapRef, { width: availableWidth }] = useSize<HTMLDivElement>({
        width: DESIGN_WIDTH + FRAME_CHROME,
        height: 0,
    })
    const isScaled = availableWidth - FRAME_CHROME >= STACK_BELOW
    const scale = isScaled ? (availableWidth - FRAME_CHROME) / DESIGN_WIDTH : 1
    /** A piece's place in the arrangement, moved down by `extra`. Stacked, pieces just flow. */
    const isArranging = useArrangeMode() && isScaled
    const [places, setPlaces] = useState(PLACES)
    const place = (id: PieceId, extra = 0): React.CSSProperties | undefined =>
        isScaled
            ? {
                  position: 'absolute',
                  left: places[id].x,
                  top: places[id].y + extra,
                  ...(SCALED_PIECES.includes(id) && { transform: `scale(${PIECE_SCALE})`, transformOrigin: '0 0' }),
              }
            : undefined
    /** In arrange mode, a cover over a piece that drags it, in design px, instead of letting it be clicked. */
    const dragCover = (id: PieceId) =>
        isArranging ? (
            <span
                className="absolute inset-0 z-20 cursor-move rounded outline-dashed outline-2 outline-black/40"
                onPointerDown={(event) => {
                    event.preventDefault()
                    const start = { x: event.clientX, y: event.clientY, place: places[id] }
                    const move = (moved: PointerEvent) =>
                        setPlaces((current) => ({
                            ...current,
                            [id]: {
                                x: Math.round(start.place.x + (moved.clientX - start.x) / scale),
                                y: Math.round(start.place.y + (moved.clientY - start.y) / scale),
                            },
                        }))
                    const stop = () => {
                        window.removeEventListener('pointermove', move)
                        window.removeEventListener('pointerup', stop)
                    }
                    window.addEventListener('pointermove', move)
                    window.addEventListener('pointerup', stop)
                }}
            />
        ) : null
    const layoutText = [
        'const PLACES = {',
        ...Object.entries(places).map(([id, { x, y }]) => `    ${id}: { x: ${x}, y: ${y} },`),
        '}',
    ].join('\n')

    return (
        // Room under the board for the checklist that hangs off it.
        <div ref={wrapRef} style={isScaled ? { paddingBottom: overhang * scale } : undefined}>
            {/* The frame: wood, outlined, then cork, outlined, with its grain. No shadow, like the guide's board. */}
            <div className={`mx-auto ${BOARD_INK} p-4`} style={{ backgroundColor: WOOD }}>
                <div
                    className={`relative ${BOARD_INK} p-6`}
                    style={{
                        backgroundColor: CORK,
                        borderRadius: CORK_RADIUS,
                        backgroundImage: CORK_GRAIN,
                    }}
                >
                    {isArranging && (
                        <div className="mb-4 rounded bg-white p-3 text-xs text-black">
                            <div className="mb-2 flex items-center justify-between gap-3">
                                <strong>Arrange mode: drag the pieces, then copy the layout</strong>
                                <button
                                    type="button"
                                    className="rounded border border-black px-2 py-1 font-bold"
                                    onClick={() => navigator.clipboard?.writeText(layoutText)}
                                >
                                    Copy layout
                                </button>
                            </div>
                            <pre className="m-0 whitespace-pre-wrap font-mono text-[11px]">{layoutText}</pre>
                        </div>
                    )}
                    <div className="relative" style={isScaled ? { height: designHeight * scale } : undefined}>
                        <div
                            className={isScaled ? 'relative' : 'flex flex-col items-center gap-10'}
                            style={
                                isScaled
                                    ? {
                                          width: DESIGN_WIDTH,
                                          height: designHeight,
                                          transform: `scale(${scale})`,
                                          transformOrigin: '0 0',
                                      }
                                    : undefined
                            }
                        >
                            <div className="relative" style={place('sign')}>
                                <CommunitySign />
                                {dragCover('sign')}
                            </div>
                            <div className="relative" style={place('pennant')}>
                                <CampusPennant />
                                {dragCover('pennant')}
                            </div>
                            <div className="relative" style={place('map')}>
                                <HogpatchMap />
                                {dragCover('map')}
                            </div>
                            <div className="relative" style={place('coupon')}>
                                <StartupCoupon />
                                {dragCover('coupon')}
                            </div>
                            <div className="relative" style={place('sticky')}>
                                <ForumStickyNote />
                                {dragCover('sticky')}
                            </div>
                            <div className="relative w-full" style={{ maxWidth: TICKET_MAX_WIDTH, ...place('ticket') }}>
                                {dragCover('ticket')}
                                <EventTicket />
                            </div>
                            <div className="relative" style={place('ad')}>
                                <HelpWantedAd />
                                {dragCover('ad')}
                            </div>
                            {/* On top, so a torn tab falls in front of everything under it. */}
                            <div className="relative z-10" style={place('flyer')}>
                                <BuildModeFlyer />
                                {dragCover('flyer')}
                            </div>
                            {/* Hangs off the bottom of the board, in front of the frame. */}
                            <div className="relative z-10" style={place('checklist')}>
                                <CommunityChecklist />
                                {dragCover('checklist')}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
