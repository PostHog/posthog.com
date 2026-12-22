import React, { useState } from 'react'
import { Button } from 'components/UI/Button'
import { Checkbox } from 'components/UI/Checkbox'

export default function ControlledCheckbox(): JSX.Element {
    const [checked, setChecked] = useState(true)

    return (
        <div className="flex flex-wrap items-center gap-4">
            <Checkbox checked={checked} onCheckedChange={setChecked} label="Email me weekly reports" />
            <Button size="sm" appearance="flat" onClick={() => setChecked(!checked)}>
                Turn {checked ? 'off' : 'on'} from outside
            </Button>
        </div>
    )
}
