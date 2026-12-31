import React from 'react'
import { Checkbox } from 'components/UI/Checkbox'

export default function CheckboxStates(): JSX.Element {
    return (
        <div className="flex flex-wrap gap-6">
            <Checkbox defaultChecked={false} label="Unchecked" />
            <Checkbox defaultChecked label="Checked" />
            <Checkbox indeterminate label="Indeterminate" />
        </div>
    )
}
