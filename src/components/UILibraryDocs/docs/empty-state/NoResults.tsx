import React, { useState } from 'react'
import { IconSearch } from '@posthog/icons'
import { EmptyState } from 'components/UI/EmptyState'
import { Button } from 'components/UI/Button'

export default function NoResults(): JSX.Element {
    const [reset, setReset] = useState(false)
    return (
        <EmptyState
            outlined
            icon={<IconSearch />}
            title={reset ? 'Search cleared' : 'No results found'}
            description={
                reset ? 'Enter a new search to find a team member.' : 'Try a different search or clear the filters.'
            }
        >
            <Button appearance="raised" onClick={() => setReset(true)}>
                Reset filters
            </Button>
        </EmptyState>
    )
}
