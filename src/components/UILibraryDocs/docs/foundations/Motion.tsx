import React from 'react'
import { Checkbox } from 'components/UI/Checkbox'
import { Slider } from 'components/UI/Slider'
import { Switch } from 'components/UI/Switch'

export default function Motion(): JSX.Element {
    return (
        <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center gap-6 text-sm">
                <Checkbox defaultChecked label="The check draws itself" />
                <Switch defaultChecked label="The thumb slides and presses down" />
            </div>
            <Slider.Root defaultValue={42} className="max-w-sm">
                <div className="flex items-center justify-between">
                    <Slider.Label>The value rolls like an odometer</Slider.Label>
                    <Slider.Value />
                </div>
                <Slider.Control>
                    <Slider.Track>
                        <Slider.Indicator />
                        <Slider.Thumb aria-label="Value" />
                    </Slider.Track>
                </Slider.Control>
            </Slider.Root>
        </div>
    )
}
