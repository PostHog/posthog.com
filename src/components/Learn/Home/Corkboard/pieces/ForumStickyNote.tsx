import React from 'react'
import Link from 'components/Link'
import { colors } from '@posthog/brand/colors'
import { LINE, SHADOW } from '../ink'
import { useSize } from '../useSize'

/** Lemon from @posthog/brand, `lighter`: sticky note paper. */
const STICKY_PAPER = colors.lemon.lighter
const CURL = 14
/**
 * The forum, advertised on a sticky note, with the layout of the Shipping & learning sticky notes:
 * a bold title and a short blurb, on square paper. Its bottom right corner curls up, so it reads as a sticky note. The paper is an
 * SVG path drawn to the note's size, like the ticket. Sticky notes stick on their own, so there's no pin.
 */
export default function ForumStickyNote(): JSX.Element {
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
