import React from 'react'
import Link from 'components/Link'
import { colors } from '@posthog/brand/colors'
import { withLearnSidebar } from '../../LearnSidebar'
import { INK, SHADOW, Pin } from '../ink'

/** Teal from @posthog/brand: `lighter` for the coupon's paper. */
const COUPON_PAPER = colors.teal.lighter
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
export default function StartupCoupon(): JSX.Element {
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
