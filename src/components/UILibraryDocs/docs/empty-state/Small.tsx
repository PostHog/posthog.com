import React from 'react'
import { IconSearch } from '@posthog/icons'
import { EmptyState } from 'components/UI/EmptyState'

export default function Small(): JSX.Element {
    return (
        <EmptyState
            size="sm"
            outlined
            className="max-w-xs"
            icon={<IconSearch />}
            title="No team members"
            description="Team members appear here after they join."
        />
    )
}
