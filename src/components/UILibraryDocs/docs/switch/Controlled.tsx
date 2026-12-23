import React, { useState } from 'react'
import { Switch } from 'components/UI/Switch'

export default function ControlledSwitch(): JSX.Element {
    const [autocapture, setAutocapture] = useState(false)

    return (
        <Switch
            checked={autocapture}
            onCheckedChange={setAutocapture}
            label={`Autocapture (${autocapture ? 'on' : 'off'})`}
        />
    )
}
