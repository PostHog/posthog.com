import React from 'react'
import { Table } from 'components/UI/Table'

const eventNames = [
    '$pageview',
    '$pageleave',
    '$autocapture',
    '$identify',
    '$groupidentify',
    '$feature_flag_called',
    '$exception',
    '$rageclick',
    '$dead_click',
    '$web_vitals',
    '$survey_shown',
    '$survey_sent',
    '$survey_dismissed',
    '$create_alias',
    '$set',
    '$opt_in',
]

const events = eventNames.map((name, index) => ({ name, count: Math.round(48210 / (index + 1)) * 7 }))

export default function StickyHeader(): JSX.Element {
    return (
        <Table
            stickyHeader
            striped
            density="compact"
            containerProps={{ className: 'max-h-[14.25rem]' }}
            rows={events}
            rowKey="name"
            columns={[
                { key: 'name', header: 'Event' },
                {
                    key: 'count',
                    header: 'Last 30 days',
                    align: 'end',
                    cell: (event) => event.count.toLocaleString('en-US'),
                },
            ]}
        />
    )
}
