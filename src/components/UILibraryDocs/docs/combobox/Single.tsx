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

export default function ComboboxSingle(): JSX.Element {
    return (
        <Combobox
            className="max-w-xs"
            label="Product"
            options={posthogProducts}
            defaultValue="Session replay"
            placeholder="e.g. Feature flags"
            emptyText="No products found"
        />
    )
}
