import React from 'react'
import { Select } from 'components/UI/Select'

const regions = [
    {
        label: 'Cloud',
        options: [
            { value: 'us', label: 'US Cloud' },
            { value: 'eu', label: 'EU Cloud' },
        ],
    },
    'separator',
    { value: 'self-hosted', label: 'Self-hosted', disabled: true },
]

export default function SelectOptionGroups(): JSX.Element {
    return <Select label="Region" options={regions} defaultValue="us" />
}
