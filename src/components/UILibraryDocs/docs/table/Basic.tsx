import React from 'react'
import { Badge } from 'components/UI/Badge'
import { Table } from 'components/UI/Table'

const flags = [
    { name: 'new-onboarding-flow', enabled: true, rollout: 100 },
    { name: 'pricing-page-v2', enabled: true, rollout: 25 },
    { name: 'hedgehog-mode', enabled: false, rollout: 0 },
]

export default function Basic(): JSX.Element {
    return (
        <Table
            caption="Feature flags in this project"
            rows={flags}
            rowKey="name"
            columns={[
                { key: 'name', header: 'Flag', rowHeader: true, className: 'font-code' },
                {
                    key: 'enabled',
                    header: 'Status',
                    cell: (flag) => (
                        <Badge color={flag.enabled ? 'green' : 'gray'}>{flag.enabled ? 'Enabled' : 'Disabled'}</Badge>
                    ),
                },
                { key: 'rollout', header: 'Rollout', align: 'end', cell: (flag) => `${flag.rollout}%` },
            ]}
        />
    )
}
