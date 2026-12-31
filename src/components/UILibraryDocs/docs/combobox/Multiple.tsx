import React from 'react'
import { Combobox } from 'components/UI/Combobox'

const posthogProducts = [
    'Product analytics',
    'Web analytics',
    'Session replay',
    'Feature flags',
    'Experiments',
    'Surveys',
    'Error tracking',
    'Data warehouse',
    'LLM analytics',
    'Workflows',
    'Logs',
    'Revenue analytics',
]

export default function ComboboxMultiple(): JSX.Element {
    return (
        <Combobox
            multiple
            className="max-w-sm"
            label="Products"
            options={posthogProducts}
            defaultValue={['Product analytics', 'Feature flags']}
            placeholder="Add products"
        />
    )
}
