import React from 'react'
import { Logo } from '@posthog/brand/logo'
import { WINDOW_BG } from 'constants/frostedSurfaces'

const VENDORS = ['PostHog Sources', 'Fivetran', 'Airbyte Cloud']

const rule = 'border-b border-[rgb(var(--text-primary)/0.14)]'

const ROWS: { label: string; values: React.ReactNode[] }[] = [
    {
        label: '100M rows/month',
        values: ['$735', '$2,894', '$2,226 (Plus) / $3,010 (Standard)'],
    },
    {
        label: 'Free tier',
        values: ['1M rows/month, every month', '500,000 MAR', '30-day trial, 400 credits'],
    },
    {
        label: 'What you pay for',
        values: ['Rows synced', 'Monthly active rows, per connection', 'Credits (rows for APIs, GB for databases)'],
    },
    {
        label: 'Minimum spend',
        values: ['None', '$5/month per connection', '$20/month (Standard)'],
    },
    {
        label: 'Historical backfills',
        values: [
            "Free for each new source's first seven days (up to 100M rows on the free plan)",
            'Count toward usage',
            'Count toward credits',
        ],
    },
]

export default function SourcesComparison(): JSX.Element {
    return (
        <section className="not-prose">
            <h2 className="m-0 text-2xl font-bold text-primary @2xl/reader-content:text-3xl">
                Same pipes, smaller bill
            </h2>
            <p className="mb-0 mt-3 max-w-prose text-lg text-secondary">
                We put 100M rows a month into each vendor's public pricing calculator. Here's what came out.
            </p>
            <div className="mt-6 min-w-0 overflow-x-auto py-4">
                <div
                    className="grid min-w-[63rem] grid-cols-[minmax(10rem,1fr)_19rem_275px_275px] text-sm"
                    role="table"
                    aria-label="Pricing at 100 million rows a month"
                >
                    <div
                        aria-hidden
                        className={`pointer-events-none z-0 ${rule}`}
                        style={{ gridColumn: '1 / -1', gridRow: 1 }}
                    />
                    <div
                        aria-hidden
                        className={`pointer-events-none z-10 col-start-2 rounded-lg border border-primary shadow-lg ${WINDOW_BG}`}
                        style={{ gridRow: `1 / span ${ROWS.length + 1}` }}
                    />
                    <div role="columnheader" className="sr-only" style={{ gridColumn: 1, gridRow: 1 }}>
                        Comparison
                    </div>
                    <div
                        role="columnheader"
                        className="z-20 flex items-end px-5 pb-2.5 pt-4 text-sm font-semibold text-primary"
                        style={{ gridColumn: 2, gridRow: 1 }}
                    >
                        <span className="inline-flex items-center gap-2">
                            <Logo layout="logomark" variant="gradient" className="h-4 w-auto shrink-0" />
                            PostHog Sources
                        </span>
                    </div>
                    <div
                        role="columnheader"
                        className="z-20 flex items-end py-2.5 pl-5 pr-0 text-13 font-semibold text-secondary"
                        style={{ gridColumn: 3, gridRow: 1 }}
                    >
                        Fivetran
                    </div>
                    <div
                        role="columnheader"
                        className="z-20 flex items-end px-0 py-2.5 text-13 font-semibold text-secondary"
                        style={{ gridColumn: 4, gridRow: 1 }}
                    >
                        Airbyte Cloud
                    </div>
                    {ROWS.map((row, rowIndex) => {
                        const last = rowIndex === ROWS.length - 1
                        const gridRow = rowIndex + 2
                        return (
                            <React.Fragment key={row.label}>
                                {!last && (
                                    <div
                                        aria-hidden
                                        className={`pointer-events-none z-0 ${rule}`}
                                        style={{ gridColumn: '1 / -1', gridRow }}
                                    />
                                )}
                                <div
                                    role="rowheader"
                                    className={`z-20 flex whitespace-nowrap px-3 py-2.5 font-normal text-secondary ${
                                        last ? 'items-start' : 'items-center'
                                    }`}
                                    style={{ gridColumn: 1, gridRow }}
                                >
                                    {row.label}
                                </div>
                                {row.values.map((value, index) => (
                                    <div
                                        key={VENDORS[index]}
                                        role="cell"
                                        className={
                                            index === 0
                                                ? `z-20 flex px-5 py-2.5 font-semibold ${
                                                      last ? 'items-start pb-4' : 'items-center'
                                                  } ${row.label === '100M rows/month' ? 'text-xl' : ''}`
                                                : `z-20 flex py-2.5 font-semibold text-secondary ${
                                                      last ? 'items-start' : 'items-center'
                                                  } ${index === 1 ? 'pl-5 pr-0' : 'px-0'}`
                                        }
                                        style={{ gridColumn: index + 2, gridRow }}
                                    >
                                        {value}
                                    </div>
                                ))}
                            </React.Fragment>
                        )
                    })}
                </div>
            </div>
        </section>
    )
}
