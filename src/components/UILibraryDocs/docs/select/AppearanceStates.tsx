import React from 'react'
import { Select } from 'components/UI/Select'
import type { FieldAppearance } from 'components/UI/styles'
import { DemoColumn, DemoColumns } from 'components/UILibraryDocs/DemoLayout'

const regions = [
    { value: 'us', label: 'US Cloud' },
    { value: 'eu', label: 'EU Cloud' },
    { value: 'self-hosted', label: 'Self-hosted' },
]

function StateColumn({ appearance }: { appearance: FieldAppearance }): JSX.Element {
    return (
        <div className="flex flex-col gap-5">
            <Select label="Empty" appearance={appearance} options={regions} placeholder="Choose a region" />
            <Select label="Filled" appearance={appearance} options={regions} defaultValue="eu" />
            <Select
                label="Invalid"
                appearance={appearance}
                options={regions}
                defaultValue="self-hosted"
                error="Self-hosted is not available on this plan."
            />
            <Select label="Disabled" appearance={appearance} options={regions} defaultValue="us" disabled />
        </div>
    )
}

export default function States(): JSX.Element {
    return (
        <DemoColumns>
            <DemoColumn label="inset · forms">
                <StateColumn appearance="inset" />
            </DemoColumn>
            <DemoColumn label="line · inline editing">
                <StateColumn appearance="line" />
            </DemoColumn>
        </DemoColumns>
    )
}
