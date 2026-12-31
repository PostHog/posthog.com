import React, { useState } from 'react'
import { RadioGroup } from 'components/UI/Radio'

const billingPeriods = [
    { value: 'monthly', label: 'Monthly' },
    { value: 'annual', label: 'Annual' },
]

export default function ControlledRadioGroup(): JSX.Element {
    const [billingPeriod, setBillingPeriod] = useState('annual')

    return (
        <div className="flex flex-col gap-3">
            <RadioGroup
                options={billingPeriods}
                value={billingPeriod}
                onValueChange={setBillingPeriod}
                aria-label="Billing period"
            />
            <span className="text-sm text-secondary">Billing period: {billingPeriod}</span>
        </div>
    )
}
