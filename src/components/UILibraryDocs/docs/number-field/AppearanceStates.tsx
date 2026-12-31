import React from 'react'
import { NumberField } from 'components/UI/NumberField'
import type { FieldAppearance } from 'components/UI/styles'
import { DemoColumn, DemoColumns } from 'components/UILibraryDocs/DemoLayout'

function StateColumn({ appearance }: { appearance: FieldAppearance }): JSX.Element {
    return (
        <div className="flex flex-col gap-5">
            <NumberField label="Empty" appearance={appearance} min={0} max={100} />
            <NumberField label="Filled" appearance={appearance} min={0} max={100} defaultValue={10} />
            <NumberField label="Invalid" appearance={appearance} defaultValue={250} error="Enter 100 or less." />
            <NumberField label="Disabled" appearance={appearance} defaultValue={10} disabled />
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
