import React from 'react'
import { RadioGroup } from 'components/UI/Radio'
import { DemoRow, DemoRows } from 'components/UILibraryDocs/DemoLayout'

const periods = [
    { value: 'monthly', label: 'Monthly' },
    { value: 'annual', label: 'Annual' },
    { value: 'quarterly', label: 'Quarterly' },
]

const periodsWithoutQuarterly = periods.map((period) => ({ ...period, disabled: period.value === 'quarterly' }))

export default function DisabledRadio(): JSX.Element {
    return (
        <DemoRows>
            <DemoRow label="One option">
                <RadioGroup
                    options={periodsWithoutQuarterly}
                    defaultValue="monthly"
                    aria-label="Billing period"
                    className="flex-row flex-wrap gap-4"
                />
            </DemoRow>
            <DemoRow label="Whole group">
                <RadioGroup
                    options={periods}
                    defaultValue="monthly"
                    aria-label="Billing period"
                    disabled
                    className="flex-row flex-wrap gap-4"
                />
            </DemoRow>
        </DemoRows>
    )
}
