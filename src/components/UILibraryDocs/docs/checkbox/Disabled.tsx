import React from 'react'
import { Checkbox } from 'components/UI/Checkbox'

export default function DisabledCheckbox(): JSX.Element {
    return (
        <div className="flex flex-wrap gap-6">
            <Checkbox disabled label="Disabled" />
            <Checkbox disabled defaultChecked label="Disabled and checked" />
        </div>
    )
}
