import React from 'react'
import { Field } from 'components/UI/Field'

export default function BasicField(): JSX.Element {
    return (
        <Field label="Project name" description="Visible to everyone in your organization." className="max-w-xs">
            <Field.Control placeholder="Hogflix" />
        </Field>
    )
}
