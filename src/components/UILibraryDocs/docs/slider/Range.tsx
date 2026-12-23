import React from 'react'
import { Slider } from 'components/UI/Slider'

export default function RangeSlider(): JSX.Element {
    return (
        <Slider
            label="Session length (minutes)"
            thumbLabels={['Shortest session', 'Longest session']}
            defaultValue={[20, 80]}
            className="max-w-sm"
        />
    )
}
