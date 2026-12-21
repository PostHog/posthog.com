import React from 'react'
import { Combobox } from 'components/UI/Combobox'

const productGroups = [
    {
        label: 'Analytics',
        options: ['Product analytics', { value: 'web', label: 'Web analytics' }, 'Revenue analytics', 'LLM analytics'],
    },
    {
        label: 'Release',
        options: ['Feature flags', 'Experiments'],
    },
    {
        label: 'Feedback',
        options: ['Session replay', 'Surveys', 'Error tracking'],
    },
]

export default function ComboboxGroups(): JSX.Element {
    return (
        <Combobox
            className="max-w-xs"
            label="Product"
            options={productGroups}
            defaultValue="web"
            placeholder="e.g. Feature flags"
            emptyText="No products found"
        />
    )
}
