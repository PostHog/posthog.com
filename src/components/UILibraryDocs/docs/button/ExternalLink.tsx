import React from 'react'
import { Button } from 'components/UI/Button'

export default function ButtonExternalLink(): JSX.Element {
    return (
        <Button to="https://app.posthog.com/signup" external appearance="raised" variant="primary">
            Get started – free
        </Button>
    )
}
