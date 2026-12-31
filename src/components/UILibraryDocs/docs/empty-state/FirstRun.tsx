import React, { useState } from 'react'
import { IconPlus } from '@posthog/icons'
import { EmptyState } from 'components/UI/EmptyState'
import { Button } from 'components/UI/Button'

export default function FirstRun(): JSX.Element {
    const [created, setCreated] = useState(false)
    return (
        <EmptyState
            icon={<IconPlus />}
            title={created ? 'Your first topic is ready' : 'Start a conversation'}
            description={created ? 'This example confirms the action.' : 'Create the first topic for your team.'}
        >
            <Button appearance="raised" variant="primary" onClick={() => setCreated(true)}>
                Create topic
            </Button>
        </EmptyState>
    )
}
