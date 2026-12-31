import React from 'react'
import { Breadcrumbs } from 'components/UI/Breadcrumbs'

export default function LongLabels(): JSX.Element {
    return (
        <div className="w-full max-w-sm rounded border border-dashed border-[rgb(var(--text-primary)/0.2)] p-2">
            <Breadcrumbs
                items={[
                    { label: 'PostHog company handbook', to: '/handbook' },
                    { label: 'Engineering practices and processes', to: '/handbook/engineering' },
                    'Website technical architecture',
                ]}
            />
        </div>
    )
}
