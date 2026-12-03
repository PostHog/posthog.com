import React from 'react'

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

/** Points for a 100×100 viewBox. */
const toPoints = (values: number[], max: number): string =>
    values.map((value, i) => `${(i / (values.length - 1)) * 100},${100 - (value / max) * 100}`).join(' ')

function Line({ values, max, className }: { values: number[]; max: number; className: string }) {
    return (
        <polyline
            points={toPoints(values, max)}
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            className={className}
        />
    )
}

export function FunnelChart(): JSX.Element {
    return (
        <div className="grid grid-cols-4 gap-3">
            {FUNNEL.map(([label, value]) => (
                <div key={label} className="flex flex-col gap-1.5">
                    <div className="relative h-32 rounded-sm bg-brand-yellow/15">
                        <div
                            className="absolute inset-x-0 bottom-0 rounded-sm bg-brand-yellow"
                            style={{ height: `${value}%` }}
                        />
                    </div>
                    <div className="text-xs leading-tight">
                        <strong>{value}%</strong>
                        <span className="block text-secondary">{label}</span>
                    </div>
                </div>
            ))}
        </div>
    )
}

export function TrendChart(): JSX.Element {
    const max = 80
    return (
        <div className="relative h-32">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
                <Line values={SIGNUPS} max={max} className="text-brand-blue" />
            </svg>
            <div
                className="absolute flex -translate-x-1/2 flex-col items-center"
                style={{
                    left: `${(DROP_INDEX / (SIGNUPS.length - 1)) * 100}%`,
                    top: `${100 - (SIGNUPS[DROP_INDEX] / max) * 100}%`,
                }}
            >
                <span className="size-2.5 -translate-y-1/2 rounded-full border-2 border-white bg-brand-coral" />
                <span className="text-xs font-semibold">Tue −12%</span>
            </div>
        </div>
    )
}

export function RetentionChart(): JSX.Element {
    return (
        <div className="space-y-2">
            <div className="relative h-32">
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
                    <Line values={RETENTION_ONBOARDED} max={100} className="text-brand-green" />
                    <Line values={RETENTION_SKIPPED} max={100} className="text-muted" />
                </svg>
            </div>
            <div className="flex flex-wrap gap-x-4 text-xs text-secondary">
                <span className="flex items-center gap-1.5">
                    <span className="size-2 rounded-full bg-brand-green" /> Completed onboarding
                </span>
                <span className="flex items-center gap-1.5">
                    <span className="size-2 rounded-full bg-[rgb(var(--text-muted))]" /> Skipped onboarding
                </span>
            </div>
        </div>
    )
}

export function CorrelationChart(): JSX.Element {
    const max = CORRELATIONS[0][1]
    return (
        <ul className="m-0 list-none space-y-2 p-0 text-xs">
            {CORRELATIONS.map(([label, lift]) => (
                <li key={label} className="grid grid-cols-[minmax(0,10rem)_1fr_2.5rem] items-center gap-2">
                    <span className="truncate text-secondary">{label}</span>
                    <span className="h-3 rounded-sm bg-brand-purple/15">
                        <span
                            className="block h-full rounded-sm bg-brand-purple"
                            style={{ width: `${(lift / max) * 100}%` }}
                        />
                    </span>
                    <strong className="text-right">{lift}×</strong>
                </li>
            ))}
        </ul>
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
