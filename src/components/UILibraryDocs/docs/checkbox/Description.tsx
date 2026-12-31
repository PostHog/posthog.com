import React from 'react'
import { CheckboxGroup } from 'components/UI/Checkbox'

const emailOptions = [
    { value: 'weekly', label: 'Weekly report', description: 'A summary of your dashboards each Monday.' },
    { value: 'alerts', label: 'Alerts', description: 'An email when an insight goes above or below its limit.' },
    { value: 'changelog', label: 'Changelog', description: 'New features and fixes, one time each month.' },
]

export default function CheckboxDescription(): JSX.Element {
    return <CheckboxGroup label="Email notifications" options={emailOptions} defaultValue={['weekly']} />
}
