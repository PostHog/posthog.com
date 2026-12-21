import React from 'react'
import { Field } from 'components/UI/Field'
import type { FieldAppearance } from 'components/UI/styles'
import { DemoColumn, DemoColumns } from 'components/UILibraryDocs/DemoLayout'

function StateColumn({ appearance }: { appearance: FieldAppearance }): JSX.Element {
    return (
        <div className="flex flex-col gap-5">
            <Field label="Empty">
                <Field.Control appearance={appearance} placeholder="Project name" />
            </Field>
            <Field label="Filled">
                <Field.Control appearance={appearance} defaultValue="Hedgebox" />
            </Field>
            <Field label="Invalid" error="A project with this name already exists.">
                <Field.Control appearance={appearance} defaultValue="Hogflix" />
            </Field>
            <Field label="Disabled" disabled>
                <Field.Control appearance={appearance} defaultValue="Hogflix" />
            </Field>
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
