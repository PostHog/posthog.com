import React from 'react'
import { Table } from 'components/UI/Table'

const events = [
    { name: '$pageview', count: 48210 },
    { name: 'insight viewed', count: 6412 },
    { name: '$autocapture', count: 31904 },
    { name: 'dashboard viewed', count: 3870 },
    { name: 'survey sent', count: 912 },
]

export default function Sortable(): JSX.Element {
    return (
        <Table
            rows={events}
            rowKey="name"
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
