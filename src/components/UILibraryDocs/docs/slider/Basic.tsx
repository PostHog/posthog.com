import React from 'react'
import { Slider } from 'components/UI/Slider'

export default function BasicSlider(): JSX.Element {
    return <Slider label="Sample rate" defaultValue={40} className="max-w-sm" />
}
