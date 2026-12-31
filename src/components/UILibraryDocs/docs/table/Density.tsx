import React from 'react'
import { Table } from 'components/UI/Table'
import { DemoLabel } from 'components/UILibraryDocs/DemoLayout'

const labels = { default: 'default · read', compact: 'compact · scan' } as const

const events = [
    { name: '$pageview', count: '1,284,302' },
    { name: '$autocapture', count: '902,118' },
    { name: '$identify', count: '64,930' },
    { name: '$feature_flag_called', count: '41,207' },
]

export default function Density(): JSX.Element {
    return (
        <div className="grid gap-5 @[44rem]:grid-cols-2">
            {(['default', 'compact'] as const).map((density) => (
                <div key={density} className="flex min-w-0 flex-col gap-2">
                    <DemoLabel>{labels[density]}</DemoLabel>
                    <Table
                        density={density}
                        striped
                        aria-label={`${density} rows`}
                        rows={events}
                        rowKey="name"
                        columns={[
                            { key: 'name', header: 'Event' },
                            { key: 'count', header: 'Last 30 days', align: 'end' },
                        ]}
                    />
                </div>
            ))}
        </div>
    )
}
