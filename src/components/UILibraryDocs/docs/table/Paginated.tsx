import React from 'react'
import { Table } from 'components/UI/Table'

const events = [
    { name: '$pageview', count: 48210 },
    { name: '$autocapture', count: 31904 },
    { name: '$pageleave', count: 22871 },
    { name: 'insight viewed', count: 6412 },
    { name: 'dashboard viewed', count: 3870 },
    { name: 'recording viewed', count: 2944 },
    { name: 'feature flag called', count: 1830 },
    { name: 'survey sent', count: 912 },
    { name: 'experiment viewed', count: 640 },
    { name: 'cohort created', count: 118 },
]

export default function Paginated(): JSX.Element {
    return (
        <Table
            rows={events}
            rowKey="name"
            pageSize={4}
            defaultSort={{ key: 'count', direction: 'descending' }}
            columns={[
                { key: 'name', header: 'Event', sortable: true },
                {
                    key: 'count',
                    header: 'This week',
                    align: 'end',
                    sortable: true,
                    cell: (event) => event.count.toLocaleString('en-US'),
                },
            ]}
        />
    )
}
