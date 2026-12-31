import React from 'react'
import { Slider } from 'components/UI/Slider'

export default function FormatValueSlider(): JSX.Element {
    return (
        <Slider
            label="Sample rate"
            defaultValue={40}
            formatValue={(formattedValues) => `${formattedValues[0]}% of sessions`}
            className="max-w-sm"
        />
    )
}
