import React from 'react'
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
    ['Completed onboarding', 55],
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
const FUNNEL_BAR = 104
const FUNNEL_HEIGHT = 140
const TREND = { x: -12, y: 8, width: CHART_WIDTH + 24, height: 100 }
const RETENTION_LABEL = 130

const useColorClass = (): string => `text-${useCurrentProduct()?.color}`

/** An SVG at its own size, which shrinks to fit a narrow window. */
function Chart({ width, height, children }: { width: number; height: number; children: React.ReactNode }) {
    return (
        <svg viewBox={`0 0 ${width} ${height}`} width={width} className="block h-auto max-w-full overflow-visible">
            {children}
        </svg>
    )
}

export function FunnelChart(): JSX.Element {
    const width = funnelWidth(FUNNEL.length, FUNNEL_BAR) - 48
    return (
        <Chart width={width} height={FUNNEL_HEIGHT + 40}>
            <FunnelBars
                x={-24}
                y={0}
                height={FUNNEL_HEIGHT}
                barWidth={FUNNEL_BAR}
                steps={FUNNEL.map(([name, value]) => ({ name, share: value / 100, detail: `${value}%` }))}
                colorClass={useColorClass()}
            />
        </Chart>
    )
}

export function TrendChart(): JSX.Element {
    const values = SIGNUPS.map((value) => value / 80)
    const drop = trendPoint(TREND, values, DROP_INDEX)
    return (
        <Chart width={CHART_WIDTH} height={TREND.y + TREND.height + 8}>
            <TrendLine {...TREND} values={values} colorClass={useColorClass()} />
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
        >
            <RetentionGrid x={0} y={0} rows={rows} labelWidth={RETENTION_LABEL} colorClass={useColorClass()} />
        </Chart>
    )
}

export function CorrelationChart(): JSX.Element {
    const max = CORRELATIONS[0][1]
    return (
        <Chart width={CHART_WIDTH} height={barListHeight(CORRELATIONS.length)}>
            <BarList
                x={0}
                y={0}
                width={CHART_WIDTH}
                rows={CORRELATIONS.map(([label, lift]) => ({ label, share: lift / max, value: `${lift}×` }))}
                colorClass={useColorClass()}
            />
        </Chart>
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
