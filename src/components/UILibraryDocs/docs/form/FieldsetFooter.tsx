import React from 'react'
import { Button } from 'components/UI/Button'
import { Fieldset } from 'components/UI/Fieldset'
import { Input } from 'components/UI/Input'

export default function FieldsetFooter(): JSX.Element {
    const [saved, setSaved] = React.useState(false)
    return (
        <Fieldset legend="Project settings" className="max-w-xl">
            <Input
                label="Project name"
                name="projectName"
                defaultValue="Website analytics"
                onChange={() => setSaved(false)}
            />
            <Fieldset.Footer>
                <span role="status">{saved ? 'Settings saved.' : 'Your team sees this name in PostHog.'}</span>
                <Button size="sm" appearance="raised" onClick={() => setSaved(true)}>
                    Save settings
                </Button>
            </Fieldset.Footer>
        </Fieldset>
    )
}
