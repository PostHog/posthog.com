import React from 'react'
import Link from 'components/Link'
import Tape from 'components/PostsIndex/Tape'
import { IconDiscord } from 'components/OSIcons'
import { LINE, SHADOW } from '../ink'
import { useSize } from '../useSize'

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
export default function HelpWantedAd(): JSX.Element {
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
