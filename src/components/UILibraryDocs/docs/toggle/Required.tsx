import React from 'react'
import { ToggleGroup } from 'components/UI/Toggle'

export default function Required(): JSX.Element {
    const [value, setValue] = React.useState('weekly')
    return (
        <div className="flex flex-col items-start gap-3">
            <ToggleGroup
                required
                defaultValue="trends"
                aria-label="Insight type"
                options={[
                    { value: 'trends', label: 'Trends' },
                    { value: 'funnels', label: 'Funnels' },
                    { value: 'retention', label: 'Retention' },
                ]}
            />
            <ToggleGroup
                required
                appearance="raised"
                value={value}
                onValueChange={setValue}
                aria-label="Report frequency"
                options={[
                    { value: 'daily', label: 'Daily' },
                    { value: 'weekly', label: 'Weekly' },
                    { value: 'monthly', label: 'Monthly' },
                ]}
            />
            <span className="text-sm text-secondary">Report frequency: {value}</span>
        </div>
    )
}
