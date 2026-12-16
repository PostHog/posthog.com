import React from 'react'

/*
 * The Learn with friends corkboard on the Learn home. Everything on it follows the Hoglitos illustration guide, like
 * the TV in the hero:
 * - One monoline: every outline is black (#000) and the same width, LINE.
 * - Flat colours, and no highlights.
 * - Shadows are black at 24% opacity (SHADOW), drawn on as flat shapes.
 * Paper colours are the `lighter` shades of @posthog/brand. See the README.
 */

/** The monoline width, in px. It matches the TV's lines at the size the hero shows it. */
export const LINE = 1.5
export const INK = 'border-[1.5px] border-black'
export const SHADOW = 'rgba(0,0,0,0.24)'
/** The board's wood and cork, from the corkboard in the illustration guide's examples ("2025 looking back"). */
/**
 * The board's and pins' outline. The guide's board is drawn heavier than the pieces on it: 5.74px on a 1920px board,
 * which is 3px at the size the page shows the board.
 */
export const BOARD_LINE = 3
export const BOARD_INK = `border-[3px] border-black`
export const WOOD = '#C58645'
export const CORK = '#E39F5C'
/**
 * The cork's grain: the guide's board has Figma's monotone noise on it, in brown (#6D3C00) at up to 25%. Here it's an
 * SVG turbulence tile, so it costs one small background image.
 */
export const CORK_GRAIN = `url("data:image/svg+xml,${encodeURIComponent(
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

export function Pin({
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
