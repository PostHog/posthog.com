import React from 'react'
import { RadioGroup } from 'components/UI/Radio'

const billingPeriods = [
    { value: 'monthly', label: 'Monthly' },
    { value: 'annual', label: 'Annual' },
]

export default function BasicRadioGroup(): JSX.Element {
    return (
        <RadioGroup
            label="Billing period"
            description="You can change this later."
            options={billingPeriods}
            defaultValue="monthly"
        />
    )
}
