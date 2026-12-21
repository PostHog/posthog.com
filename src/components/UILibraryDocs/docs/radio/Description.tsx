import React from 'react'
import { RadioGroup } from 'components/UI/Radio'

const hostingOptions = [
    { value: 'us', label: 'US Cloud', description: 'PostHog stores your data in Virginia.' },
    { value: 'eu', label: 'EU Cloud', description: 'PostHog stores your data in Frankfurt.' },
    { value: 'self-hosted', label: 'Self-hosted', description: 'You store your data on your own servers.' },
]

export default function RadioDescription(): JSX.Element {
    return <RadioGroup label="Data region" options={hostingOptions} defaultValue="us" />
}
