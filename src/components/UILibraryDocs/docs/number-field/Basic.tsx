import React from 'react'
import { NumberField } from 'components/UI/NumberField'

export default function NumberFieldBasic(): JSX.Element {
    return (
        <NumberField
            label="Monthly events (millions)"
            description="Drag the label left or right to change the value."
            min={0}
            max={100}
            defaultValue={10}
        />
    )
}
