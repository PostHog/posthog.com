import React from 'react'
import { ScrollArea } from 'components/UI/ScrollArea'

const dashboards = [
    'Product analytics',
    'Web analytics',
    'Revenue',
    'Retention',
    'Signups',
    'Errors',
    'Experiments',
    'Surveys',
]

export default function ScrollAreaHorizontal(): JSX.Element {
    return (
        <ScrollArea orientation="horizontal" className="max-w-sm rounded border border-primary" aria-label="Dashboards">
            <div className="flex w-max gap-2 p-3">
                {dashboards.map((name) => (
                    <div
                        key={name}
                        className="w-32 shrink-0 rounded border border-primary bg-accent px-3 py-6 text-sm font-semibold"
                    >
                        {name}
                    </div>
                ))}
            </div>
        </ScrollArea>
    )
}
