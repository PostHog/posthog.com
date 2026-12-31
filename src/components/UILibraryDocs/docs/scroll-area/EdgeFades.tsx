import React from 'react'
import { ScrollArea } from 'components/UI/ScrollArea'
import { DemoColumn, DemoColumns } from 'components/UILibraryDocs/DemoLayout'

const insights = ['Trends', 'Funnels', 'Retention', 'Paths', 'Lifecycle', 'Stickiness', 'Revenue', 'Session replay']

export default function EdgeFades(): JSX.Element {
    return (
        <DemoColumns>
            <DemoColumn label="Vertical">
                <ScrollArea edgeFades className="h-40 rounded border border-primary" aria-label="Insight types">
                    <div className="p-3">
                        {insights.map((insight) => (
                            <div key={insight} className="py-1.5 text-sm">
                                {insight}
                            </div>
                        ))}
                    </div>
                </ScrollArea>
            </DemoColumn>
            <DemoColumn label="Horizontal">
                <ScrollArea
                    edgeFades
                    orientation="horizontal"
                    className="rounded border border-primary"
                    aria-label="Dashboard tabs"
                >
                    <div className="flex w-max gap-2 p-3">
                        {[...insights, ...insights].map((insight, index) => (
                            <span
                                key={`${insight}-${index}`}
                                className="whitespace-nowrap rounded border border-primary px-2 py-1 text-sm"
                            >
                                {insight}
                            </span>
                        ))}
                    </div>
                </ScrollArea>
            </DemoColumn>
        </DemoColumns>
    )
}
