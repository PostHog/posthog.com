import React, { useEffect, useRef, useState } from 'react'
import { navigate } from 'gatsby'
import Link from 'components/Link'
import { LOGO_SRC } from 'components/BuildMode/Masthead'
import Tape from 'components/PostsIndex/Tape'
import { withLearnSidebar } from '../../LearnSidebar'
import { LINE, SHADOW } from '../ink'

// The newsletter with the Learn sidebar. The flyer's link and its tear-off both go here.
const NEWSLETTER_URL = withLearnSidebar('/newsletter')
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
export default function BuildModeFlyer(): JSX.Element {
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
