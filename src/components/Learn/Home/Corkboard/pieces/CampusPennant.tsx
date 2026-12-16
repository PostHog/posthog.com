import React from 'react'
import Link from 'components/Link'
import { colors } from '@posthog/brand/colors'
import { withLearnSidebar } from '../../LearnSidebar'
import { LINE, SHADOW } from '../ink'

/** Cobalt from @posthog/brand: the pennant is one colour of felt. */
const PENNANT_FELT = colors.cobalt.core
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
export default function CampusPennant(): JSX.Element {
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
