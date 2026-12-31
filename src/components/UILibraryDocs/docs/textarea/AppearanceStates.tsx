import React from 'react'
import { Textarea } from 'components/UI/Textarea'
import type { FieldAppearance } from 'components/UI/styles'
import { DemoColumn, DemoColumns } from 'components/UILibraryDocs/DemoLayout'

function StateColumn({ appearance }: { appearance: FieldAppearance }): JSX.Element {
    return (
        <div className="flex flex-col gap-5">
            <Textarea label="Empty" appearance={appearance} placeholder="What does this project track?" />
            <Textarea
                label="Filled"
                appearance={appearance}
                defaultValue="Signups and activation for the Hogflix web app."
            />
            <Textarea
                label="Invalid"
                error="Write at least 10 characters."
                appearance={appearance}
                defaultValue="TBD"
            />
            <Textarea
                label="Disabled"
                disabled
                appearance={appearance}
                defaultValue="Signups and activation for the Hogflix web app."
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
