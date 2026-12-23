import React from 'react'
import { IconSearch } from '@posthog/icons'
import { Autocomplete } from 'components/UI/Autocomplete'

const docsPageGroups = [
    {
        label: 'Product analytics',
        options: ['Capture events', 'Identify users', 'Create a funnel', 'Build a dashboard'],
    },
    {
        label: 'Session replay',
        options: ['Watch recordings', 'Mask sensitive data'],
    },
    {
        label: 'Feature flags',
        options: ['Create a feature flag', 'Roll out to a cohort'],
    },
]

export default function AutocompleteGroups(): JSX.Element {
    return (
        <Autocomplete
            className="max-w-xs"
            label="Search the docs"
            options={docsPageGroups}
            icon={<IconSearch />}
            placeholder="e.g. funnel"
            emptyText="No pages found"
        />
    )
}
