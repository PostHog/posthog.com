import React, { useState } from 'react'
import { graphql, useStaticQuery } from 'gatsby'
import { Emphasis } from 'components/UI/Emphasis'
import Link from 'components/Link'
import Panels from './Panels'
import Receipt from './Receipt'
import { ScaleDataContext, dottedUnderline, formatCount, lines, useScaleData } from './data'
import { useSwap } from './useSwap'
import type { LineKey, ScaleData } from './data'

const FIRST_TURN_SECONDS = 10
const TURN_SECONDS = 5

type HeadingLevel = 'h1' | 'h2'

export const scaleDataFields = graphql`
    fragment ScaleDataFields on ScaleData {
        dayLabel
        relativeDay
        totals {
            rowsRead
            events
            logs
            flags
            mcp
            reports
            salesCalls
        }
        logBytes
        databaseQueries
        rowsReadSeries
        queryDurations {
            queries
            medianMs
            shareUnderOneSecond
            counts
        }
        logOrgSizes {
            orgs
            shares
        }
        mcpClients {
            label
            share
        }
        status {
            polledAt
            eventLag {
                hours
                median
                p99
            }
            flagResponse {
                hours
                median
                p99
            }
        }
    }
`

export function useStaticScaleData(): ScaleData | null {
    const { scaleData } = useStaticQuery(graphql`
        {
            scaleData {
                ...ScaleDataFields
            }
        }
    `)
    return scaleData
}

function lineAfter(key: LineKey): LineKey {
    return lines[(lines.findIndex((line) => line.key === key) + 1) % lines.length].key
}

/**
 * "Yesterday, we read 136 trillion rows", one line per stat, stacked in one grid cell so the
 * longest line sets the size. Only the shown line is visible, and it swaps with the panels.
 */
function RotatingLines({
    shown,
    swapClass,
    inline = false,
}: {
    shown: LineKey
    swapClass: string
    inline?: boolean
}): JSX.Element {
    const { relativeDay, totals } = useScaleData()
    return (
        <>
            {lines.map((line) => {
                const active = line.key === shown
                const swap = active ? swapClass : ''
                return (
                    <span key={line.key} className={`[grid-area:1/1] whitespace-nowrap ${active ? '' : 'invisible'}`}>
                        {relativeDay}, we <span className={`inline-block ${swap}`}>{line.verb}</span>
                        {inline && ' '}
                        <span className={`${inline ? 'inline-block' : 'block'} ${swap}`}>
                            <Emphasis>
                                {formatCount(totals[line.key])} {line.noun}
                            </Emphasis>
                        </span>
                        {inline && '.'}
                    </span>
                )
            })}
        </>
    )
}

function HighlightsContent({
    Heading,
    title,
    subtitle,
}: {
    Heading: HeadingLevel
    title?: React.ReactNode
    subtitle?: React.ReactNode
}): JSX.Element {
    const { relativeDay } = useScaleData()
    const [selected, setSelected] = useState<LineKey>('rowsRead')
    const [rotating, setRotating] = useState(true)
    const [firstTurn, setFirstTurn] = useState(true)
    const { shown, swapClass } = useSwap(selected)
    const next = lineAfter(selected)
    const select = (key: LineKey) => {
        setSelected(key)
        setRotating(false)
    }
    return (
        <div className="scale-stage mx-auto grid max-w-6xl [--scale-accent:theme(colors.brand.yellow.DEFAULT)] [--scale-accent-2:theme(colors.brand.blue.DEFAULT)] grid-cols-[minmax(0,1fr)] gap-8 @3xl:grid-cols-[22rem_minmax(0,1fr)] @3xl:grid-rows-[auto_1fr] @3xl:gap-x-10">
            {title ? (
                <header className="@3xl:col-start-2 @3xl:row-start-1">
                    <Heading className="mt-0 mb-3">{title}</Heading>
                    {/* Narrow layouts already show this line on top of each panel. */}
                    <p className="m-0 hidden @3xl:grid">
                        <RotatingLines shown={shown} swapClass={swapClass} inline />
                    </p>
                    {subtitle && <p className="m-0">{subtitle}</p>}
                </header>
            ) : (
                <>
                    <Heading className="m-0 text-3xl font-bold @3xl:hidden">{relativeDay} at PostHog:</Heading>
                    <header className="hidden flex-col gap-6 @container @3xl:col-start-2 @3xl:row-start-1 @3xl:flex">
                        <Heading className="m-0 grid text-[1.75rem] font-bold leading-[1.15] @[26.5rem]:text-[2rem] @[30rem]:text-[2.25rem] @[36.5rem]:text-[2.75rem] @[43rem]:text-[3.25rem]">
                            <RotatingLines shown={shown} swapClass={swapClass} />
                        </Heading>
                        <p className="m-0 max-w-prose text-lg text-secondary">Here are the receipts.</p>
                    </header>
                </>
            )}
            <Receipt
                selected={selected}
                rotating={rotating}
                rotateSeconds={firstTurn ? FIRST_TURN_SECONDS : TURN_SECONDS}
                onSelect={select}
                onAdvance={() => {
                    setFirstTurn(false)
                    setSelected(next)
                }}
                className="not-prose relative z-10 hidden @3xl:col-start-1 @3xl:block @3xl:row-span-2 @3xl:row-start-1"
            />
            <div className="not-prose flex flex-col gap-3 @3xl:col-span-2 @3xl:col-start-1 @3xl:row-start-2 @3xl:ml-48 @3xl:self-start">
                <Panels
                    shown={shown}
                    next={next}
                    swapClass={swapClass}
                    onNext={() => select(next)}
                    dayInHeading={Boolean(title)}
                />
                <p className="m-0 text-sm text-secondary @3xl:pl-[12.5rem]">
                    Running PostHog at serious scale?{' '}
                    <Link to="/enterprise" state={{ newWindow: true }} className={`font-semibold ${dottedUnderline}`}>
                        Talk to us about enterprise
                    </Link>
                </p>
            </div>
        </div>
    )
}

export default function Highlights({
    data,
    headingLevel = 'h1',
    title,
    subtitle,
    className = '',
}: {
    data: ScaleData
    headingLevel?: HeadingLevel
    title?: React.ReactNode
    subtitle?: React.ReactNode
    className?: string
}): JSX.Element {
    return (
        <div className={`@container ${title ? '' : 'not-prose'} ${className}`}>
            <ScaleDataContext.Provider value={data}>
                <HighlightsContent Heading={headingLevel} title={title} subtitle={subtitle} />
            </ScaleDataContext.Provider>
        </div>
    )
}
