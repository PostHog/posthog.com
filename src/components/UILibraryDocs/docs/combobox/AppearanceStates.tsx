import React from 'react'
import { Combobox } from 'components/UI/Combobox'
import type { FieldAppearance } from 'components/UI/styles'
import { DemoColumn, DemoColumns } from 'components/UILibraryDocs/DemoLayout'

const posthogProducts = [
    'Product analytics',
    'Session replay',
    'Feature flags',
    'Experiments',
    'Surveys',
    'Data warehouse',
]

function StateColumn({ appearance }: { appearance: FieldAppearance }): JSX.Element {
    return (
        <div className="flex flex-col gap-5">
            <Combobox
                label="Empty"
                appearance={appearance}
                options={posthogProducts}
                placeholder="e.g. Feature flags"
            />
            <Combobox
                label="Filled"
                appearance={appearance}
                options={posthogProducts}
                defaultValue="Session replay"
                placeholder="e.g. Feature flags"
            />
            <Combobox
                label="Invalid"
                error="Data warehouse is not on this plan."
                appearance={appearance}
                options={posthogProducts}
                defaultValue="Data warehouse"
                placeholder="e.g. Feature flags"
            />
            <Combobox
                label="Disabled"
                disabled
                appearance={appearance}
                options={posthogProducts}
                defaultValue="Session replay"
                placeholder="e.g. Feature flags"
            />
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
