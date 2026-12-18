import React from 'react'
import { Switch } from 'components/UI/Switch'

export default function DisabledSwitch(): JSX.Element {
    return (
        <div className="flex flex-wrap gap-6">
            <Switch disabled label="Disabled" />
            <Switch disabled defaultChecked label="Disabled and on" />
        </div>
    )
}
