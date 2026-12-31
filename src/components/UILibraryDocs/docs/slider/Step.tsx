import React from 'react'
import { Slider } from 'components/UI/Slider'

export default function SliderStep(): JSX.Element {
    return <Slider label="Events per second" defaultValue={1250} max={5000} step={50} className="max-w-sm" />
}
