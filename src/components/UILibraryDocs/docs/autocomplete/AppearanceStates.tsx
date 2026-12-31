import React from 'react'
import { Autocomplete } from 'components/UI/Autocomplete'
import type { FieldAppearance } from 'components/UI/styles'
import { DemoColumn, DemoColumns } from 'components/UILibraryDocs/DemoLayout'

const docsPages = ['Capture events', 'Identify users', 'Create a funnel', 'Build a dashboard', 'Watch recordings']

function StateColumn({ appearance }: { appearance: FieldAppearance }): JSX.Element {
    return (
        <div className="flex flex-col gap-5">
            <Autocomplete label="Empty" options={docsPages} appearance={appearance} placeholder="e.g. funnel" />
            <Autocomplete
                label="Filled"
                options={docsPages}
                appearance={appearance}
                placeholder="e.g. funnel"
                defaultValue="Create a funnel"
            />
            <Autocomplete
                label="Invalid"
                error="No page has this title."
                options={docsPages}
                appearance={appearance}
                placeholder="e.g. funnel"
                defaultValue="Old dashboards"
            />
            <Autocomplete
                label="Disabled"
                disabled
                options={docsPages}
                appearance={appearance}
                placeholder="e.g. funnel"
                defaultValue="Create a funnel"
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
