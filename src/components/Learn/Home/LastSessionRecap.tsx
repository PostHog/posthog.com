import React from 'react'
import Link from 'components/Link'

interface SessionRecap {
    sessionName: string
    heldOn: string
    attendeeCount: number
    covered: string[]
    links: { label: string; to: string }[]
}

// Sample until recaps have a source the team writes to; never quote member messages here.
const SAMPLE_RECAP: SessionRecap = {
    sessionName: 'CoWorking Hangout Sesh',
    heldOn: 'Wed, Dec 2',
    attendeeCount: 12,
    covered: [
        'Two people wired up their first funnel and found the step where most signups drop off.',
        'We walked through sending feature flag payloads to a mobile app without a release.',
        'Someone asked how to keep test users out of insights, so we set up a filter together.',
    ],
    links: [
        { label: 'Funnels', to: '/docs/product-analytics/funnels' },
        { label: 'Feature flag payloads', to: '/docs/feature-flags/creating-feature-flags#payloads' },
        {
            label: 'Filter internal users',
            to: '/docs/product-analytics/trends/filters#filtering-internal-and-test-users',
        },
    ],
}

function MemoField({ label, children }: { label: string; children: React.ReactNode }): JSX.Element {
    return (
        <div className="flex gap-3 border-b border-primary py-1.5 text-sm">
            <dt className="w-16 shrink-0 font-bold uppercase tracking-wider text-secondary">{label}</dt>
            <dd className="m-0 min-w-0 flex-1">{children}</dd>
        </div>
    )
}

export default function LastSessionRecap(): JSX.Element {
    const recap = SAMPLE_RECAP
    return (
        <section className="mt-12">
            <div className="flex items-baseline justify-between gap-4">
                <h2 className="m-0 text-xl font-bold">Last session</h2>
                <Link
                    to="/learn/discord"
                    className="shrink-0 whitespace-nowrap text-sm font-semibold text-primary hover:underline"
                >
                    Past sessions &rarr;
                </Link>
            </div>
            <article className="relative mt-4 rounded-md border border-primary bg-white p-6 dark:bg-dark @xl:p-8">
                <span className="absolute right-4 top-4 rounded-sm border border-dashed border-primary px-1.5 text-xs font-bold uppercase tracking-wider text-secondary">
                    Sample
                </span>
                <p className="m-0 font-mono text-xs font-bold uppercase tracking-widest text-secondary">Recap</p>
                <dl className="m-0 mt-3 max-w-xl">
                    <MemoField label="Re">
                        <span className="font-bold">{recap.sessionName}</span>, {recap.heldOn}
                    </MemoField>
                    <MemoField label="From">The PostHog team</MemoField>
                    <MemoField label="Came">{recap.attendeeCount} people</MemoField>
                </dl>
                <ul className="m-0 mt-4 max-w-2xl list-disc space-y-1.5 pl-5 text-[15px] leading-6">
                    {recap.covered.map((point) => (
                        <li key={point}>{point}</li>
                    ))}
                </ul>
                <div className="mt-5 flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-secondary">Links from the session</span>
                    {recap.links.map(({ label, to }) => (
                        <Link
                            key={to}
                            to={to}
                            className="rounded border border-primary bg-primary px-2 py-0.5 text-sm font-semibold !text-primary !no-underline hover:bg-accent"
                        >
                            {label}
                        </Link>
                    ))}
                </div>
            </article>
        </section>
    )
}
