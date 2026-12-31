import React from 'react'
import { Slider } from 'components/UI/Slider'

export default function DisabledSlider(): JSX.Element {
    return <Slider label="Data retention (days)" defaultValue={30} max={90} disabled className="max-w-sm" />
}
