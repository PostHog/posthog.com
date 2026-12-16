import React from 'react'
import Link from 'components/Link'
import { colors } from '@posthog/brand/colors'
import { withLearnSidebar } from '../../LearnSidebar'
import { LINE, SHADOW, Pin } from '../ink'

/** The Hogpatch map's colours, from @posthog/brand and the site: light accent grey land, lime park, blue bay, coral. */
const MAP = {
    land: '#E5E7E0',
    park: colors.lime.lighter,
    water: colors.blue.lighter,
    pin: colors.coral.core,
    scribble: colors.coral.core,
}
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
export default function HogpatchMap(): JSX.Element {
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
