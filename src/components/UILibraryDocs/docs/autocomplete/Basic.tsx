import React from 'react'
import { IconSearch } from '@posthog/icons'
import { Autocomplete } from 'components/UI/Autocomplete'

const docsPages = [
    'Capture events',
    'Identify users',
    'Create a funnel',
    'Build a dashboard',
    'Watch recordings',
    'Mask sensitive data',
    'Create a feature flag',
    'Roll out to a cohort',
]

export default function AutocompleteBasic(): JSX.Element {
    return (
        <Autocomplete
            className="max-w-xs"
            label="Search the docs"
            options={docsPages}
            icon={<IconSearch />}
            placeholder="e.g. funnel"
            emptyText="No pages found"
        />
    )
}
