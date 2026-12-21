import React from 'react'
import { useId } from 'components/UI/utils'
import { TAPE_COLORS, type TapeColor } from './tapes'
import '../Home/Show/show.css'

/** The spine's size in px, without its shadow. */
export const SPINE = { width: 64, height: 300, shadow: 5 }

const LINE = 3
const MARKER = "'Permanent Marker', sans-serif"

/**
 * A VHS tape standing on its end, spine out, in the Hoglitos style: one black line, flat colours, and a flat 24%
 * shadow. The label has a colour band and the title in marker. Matches "Learn / VHS tape spine" in Figma.
 */
export function VhsSpine({ title, color }: { title: string; color: TapeColor }): JSX.Element {
    const { width: w, height: h, shadow } = SPINE
    const label = { x: 9, y: 38, w: w - 26, h: h - 76, band: 24 }
    const labelOutline = {
        x: label.x + LINE / 2,
        y: label.y + LINE / 2,
        width: label.w - LINE,
        height: label.h - LINE,
        rx: 2,
    }
    const clipId = `vhs-label-${useId().replace(/:/g, '')}`
    return (
        <span className="relative block" style={{ width: w + shadow, height: h + shadow }}>
            <svg width={w + shadow} height={h + shadow} viewBox={`0 0 ${w + shadow} ${h + shadow}`} aria-hidden="true">
                <rect x={shadow} y={shadow} width={w} height={h} rx={6} fill="#000" fillOpacity={0.24} />
                <rect
                    x={LINE / 2}
                    y={LINE / 2}
                    width={w - LINE}
                    height={h - LINE}
                    rx={5}
                    fill="#2D2D2D"
                    stroke="#000"
                    strokeWidth={LINE}
                />
                <rect x={w - 13} y={LINE} width={10} height={h - LINE * 2} fill="#1F1F1F" />
                <rect x={w - 14.5} y={LINE} width={LINE} height={h - LINE * 2} fill="#000" />
                {[10, 17, 24, h - 27, h - 20, h - 13].map((y) => (
                    <rect key={y} x={7} y={y} width={w - 28} height={3} rx={1.5} fill="#4D4D4D" />
                ))}
                {/* The paper and the band are clipped to the label's outline, so no white or colour shows past its
                    rounded corners. */}
                <defs>
                    <clipPath id={clipId}>
                        <rect {...labelOutline} />
                    </clipPath>
                </defs>
                <g clipPath={`url(#${clipId})`}>
                    <rect x={label.x} y={label.y} width={label.w} height={label.h} fill="#FFF" />
                    <rect x={label.x} y={label.y} width={label.w} height={label.band} fill={TAPE_COLORS[color]} />
                    <rect x={label.x} y={label.y + label.band - LINE / 2} width={label.w} height={LINE} fill="#000" />
                </g>
                <rect {...labelOutline} fill="none" stroke="#000" strokeWidth={LINE} />
            </svg>
            {/* The title reads top to bottom, like a tape on a shelf. */}
            <span
                className="absolute flex items-center justify-center overflow-hidden whitespace-nowrap text-black"
                style={{
                    left: label.x,
                    top: label.y + label.band + 6,
                    width: label.w,
                    height: label.h - label.band - 12,
                    writingMode: 'vertical-rl',
                    fontFamily: MARKER,
                    fontSize: title.length >= 16 ? 15 : 18,
                    lineHeight: 1,
                    textOverflow: 'ellipsis',
                }}
            >
                {title}
            </span>
        </span>
    )
}
