import React, { useEffect, useRef, useState } from 'react'
import { useCurrentProduct } from 'components/Products/ProductRedesign/context'
import {
    BarList,
    barListHeight,
    FunnelBars,
    funnelWidth,
    RetentionGrid,
    retentionHeight,
    retentionWidth,
    TrendLine,
    trendPoint,
} from 'components/Products/Demos/Charts'

const FUNNEL: [string, number][] = [
    ['Signed up', 100],
    ['Verified email', 78],
    ['Onboarded', 55],
    ['Created project', 41],
]
const SIGNUPS = [62, 64, 61, 66, 68, 65, 67, 69, 66, 52, 63, 67, 68, 70]
const DROP_INDEX = 9
const RETENTION_ONBOARDED = [100, 64, 52, 46, 42]
const RETENTION_SKIPPED = [100, 31, 20, 16, 14]
const CORRELATIONS: [string, number][] = [
    ['Invited a teammate', 2.4],
    ['Created a dashboard', 1.9],
    ['Connected a data source', 1.6],
    ['Watched a session replay', 1.3],
]
const QUERY = `SELECT count(DISTINCT person_id)
FROM events
WHERE event = 'signup_completed'
  AND person_id NOT IN (
    SELECT person_id FROM events
    WHERE event = 'project_created'
  )`

const CHART_WIDTH = 460
const FUNNEL_HEIGHT = 120
/** Below this width, the step names overlap, so the funnel shrinks to fit instead. */
const FUNNEL_MIN_WIDTH = 330
const TREND_HEIGHT = 100
const RETENTION_LABEL = 130
/** The charts have small text for their size, so they draw larger. */
const TEXT_SCALE = 1.2

const useColorClass = (): string => `text-${useCurrentProduct()?.color}`

/** The width of the answer box in chart units at `TEXT_SCALE`, so a chart can fill it with its text at a fixed size. */
function useBoxWidth(): [React.RefObject<HTMLDivElement>, number] {
    const ref = useRef<HTMLDivElement>(null)
    const [boxWidth, setBoxWidth] = useState(CHART_WIDTH)
    useEffect(() => {
        if (!ref.current) return
        const observer = new ResizeObserver(([entry]) => setBoxWidth(entry.contentRect.width))
        observer.observe(ref.current)
        return () => observer.disconnect()
    }, [])
    return [ref, boxWidth / TEXT_SCALE]
}

/** An SVG at `scale` times its own size, which shrinks to fit a narrow window. */
function Chart({
    width,
    height,
    scale = 1,
    children,
}: {
    width: number
    height: number
    scale?: number
    children: React.ReactNode
}) {
    return (
        <svg
            viewBox={`0 0 ${width} ${height}`}
            width={width * scale}
            className="block h-auto max-w-full overflow-visible"
        >
            {children}
        </svg>
    )
}

export function FunnelChart(): JSX.Element {
    const [ref, boxWidth] = useBoxWidth()
    const width = Math.max(boxWidth, FUNNEL_MIN_WIDTH)
    const barWidth = (width - funnelWidth(FUNNEL.length, 0) + 48) / FUNNEL.length
    return (
        <div ref={ref}>
            <Chart width={width} height={FUNNEL_HEIGHT + 40} scale={TEXT_SCALE}>
                <FunnelBars
                    x={-24}
                    y={0}
                    height={FUNNEL_HEIGHT}
                    barWidth={barWidth}
                    steps={FUNNEL.map(([name, value]) => ({ name, share: value / 100, detail: `${value}%` }))}
                    colorClass={useColorClass()}
                />
            </Chart>
        </div>
    )
}

export function TrendChart(): JSX.Element {
    const values = SIGNUPS.map((value) => value / 80)
    const [ref, width] = useBoxWidth()
    const trend = { x: -12, y: 8, width: width + 24, height: TREND_HEIGHT }
    const drop = trendPoint(trend, values, DROP_INDEX)
    return (
        <div ref={ref}>
            <Chart width={width} height={trend.y + trend.height + 8} scale={TEXT_SCALE}>
                <TrendLine {...trend} values={values} colorClass={useColorClass()} />
                <circle cx={drop.x} cy={drop.y} r={4} strokeWidth={2} className="fill-brand-coral stroke-white" />
                <text
                    x={drop.x}
                    y={drop.y + 20}
                    fontSize={11}
                    fontWeight={600}
                    textAnchor="middle"
                    className="fill-primary"
                >
                    Tue −12%
                </text>
            </Chart>
        </div>
    )
}

export function RetentionChart(): JSX.Element {
    const rows = [
        { label: 'Completed onboarding', cohort: RETENTION_ONBOARDED.map((value) => value / 100) },
        { label: 'Skipped onboarding', cohort: RETENTION_SKIPPED.map((value) => value / 100) },
    ]
    return (
        <Chart
            width={retentionWidth(RETENTION_ONBOARDED.length, RETENTION_LABEL)}
            height={retentionHeight(rows.length)}
            scale={TEXT_SCALE}
        >
            <RetentionGrid x={0} y={0} rows={rows} labelWidth={RETENTION_LABEL} colorClass={useColorClass()} />
        </Chart>
    )
}

export function CorrelationChart(): JSX.Element {
    const max = CORRELATIONS[0][1]
    const [ref, width] = useBoxWidth()
    return (
        <div ref={ref}>
            <Chart width={width} height={barListHeight(CORRELATIONS.length)} scale={TEXT_SCALE}>
                <BarList
                    x={0}
                    y={0}
                    width={width}
                    rows={CORRELATIONS.map(([label, lift]) => ({ label, share: lift / max, value: `${lift}×` }))}
                    colorClass={useColorClass()}
                />
            </Chart>
        </div>
    )
}

export function SQLResult(): JSX.Element {
    return (
        <div className="text-xs">
            <pre className="m-0 overflow-x-auto rounded bg-accent p-3 font-code leading-relaxed">{QUERY}</pre>
            <div className="flex justify-between pt-3">
                <span className="text-secondary">count(DISTINCT person_id)</span>
                <strong>4,812</strong>
            </div>
        </div>
    )
}
