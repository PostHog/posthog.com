import React, { useState } from 'react'
import { Button } from 'components/UI/Button'
import { CheckboxGroup } from 'components/UI/Checkbox'
import { Form } from 'components/UI/Form'
import { Input } from 'components/UI/Input'
import { NumberField } from 'components/UI/NumberField'
import { RadioGroup } from 'components/UI/Radio'
import { Select } from 'components/UI/Select'
import { Switch } from 'components/UI/Switch'

const SAVE_MS = 800

const timeZones = [
    { value: 'utc', label: 'UTC' },
    { value: 'new-york', label: 'New York' },
    { value: 'london', label: 'London' },
]

const products = [
    { value: 'analytics', label: 'Product analytics' },
    { value: 'replay', label: 'Session replay' },
    { value: 'flags', label: 'Feature flags' },
]

const accessLevels = [
    { value: 'organization', label: 'Everyone in the organization' },
    { value: 'invited', label: 'Only invited members' },
]

const slugPattern = /^[a-z0-9-]+$/

const validateSlug = (value: unknown): string | null =>
    slugPattern.test(String(value)) ? null : 'Use lowercase letters, numbers, and hyphens, with no spaces.'

const saveSettings = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, SAVE_MS))

export default function SettingsForm(): JSX.Element {
    const [saved, setSaved] = useState<Record<string, unknown> | null>(null)
    const [deleted, setDeleted] = useState(false)

    return (
        <Form
            className="max-w-md"
            onFormSubmit={async (values) => {
                await saveSettings()
                setSaved(values)
            }}
        >
            <Input
                label="Project slug"
                name="slug"
                required
                validate={validateSlug}
                defaultValue="hogflix-web"
                description="The slug is part of the project URL."
            />
            <Select label="Time zone" name="timeZone" options={timeZones} defaultValue="utc" />
            <CheckboxGroup name="products" label="Products" options={products} defaultValue={['analytics']} />
            <RadioGroup name="access" label="Access" options={accessLevels} defaultValue="organization" />
            <NumberField
                label="Session replay sample rate"
                name="sampleRate"
                suffix="%"
                min={0}
                max={100}
                defaultValue={50}
            />
            <Switch label="Anonymize IP addresses" name="anonymizeIps" defaultChecked />
            <div className="flex items-center justify-between gap-3">
                <Form.Submit>Save settings</Form.Submit>
                <Button variant="danger" confirm="Delete this project?" onClick={() => setDeleted(true)}>
                    Delete project
                </Button>
            </div>
            {deleted && <span className="text-sm text-secondary">You deleted the project.</span>}
            {saved && (
                <ul className="m-0 flex list-none flex-col gap-1.5 p-0 font-code text-13">
                    {Object.entries(saved).map(([name, value]) => (
                        <li key={name}>
                            {name}: {JSON.stringify(value)}
                        </li>
                    ))}
                </ul>
            )}
        </Form>
    )
}
