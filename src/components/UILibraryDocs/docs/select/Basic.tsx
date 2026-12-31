import React from 'react'
import { Select } from 'components/UI/Select'

const regions = [
    { value: 'us', label: 'US Cloud' },
    { value: 'eu', label: 'EU Cloud' },
    { value: 'self-hosted', label: 'Self-hosted' },
]

export default function SelectBasic(): JSX.Element {
    return <Select label="Region" options={regions} defaultValue="us" />
}
