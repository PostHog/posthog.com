import React from 'react'
import Link from 'components/Link'
import { colors } from '@posthog/brand/colors'
import { withLearnSidebar } from '../../LearnSidebar'
import { LINE, SHADOW, Pin } from '../ink'
import { useSize } from '../useSize'

/** A ticket's size, in px. Its lines are truncated, so the height is fixed. */
const TICKET_HEIGHT = 120
export const TICKET_MAX_WIDTH = 364
const STUB_WIDTH = 72
const NOTCH_RADIUS = 9
const CORNER = 5
/** Coral from @posthog/brand: `lighter` for the paper, and the core colour, faint, for the stub. */
const TICKET_PAPER = colors.coral.lighter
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
/** The ticket's serial number. */
const TICKET_SERIAL = '318808'

/**
 * Builder events, as a roll ticket like the ones torn off at a raffle or a fair: "Admit one", a serial number, a
 * perforated stub, and a notch cut out at each end of the perforation. Like every piece on the board, it's a way
 * into its section: the whole ticket links to the events page.
 */
export default function EventTicket(): JSX.Element {
    const [ref, { width }] = useSize<HTMLDivElement>({ width: TICKET_MAX_WIDTH, height: 0 })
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
