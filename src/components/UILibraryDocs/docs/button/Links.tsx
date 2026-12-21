import React from 'react'
import { IconBook } from '@posthog/icons'
import { Button } from 'components/UI/Button'

export default function ButtonLinks(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center gap-3">
            <Button to="/pricing" variant="primary">
                See pricing
            </Button>
            <Button to="/docs" icon={<IconBook />}>
                Read the docs
            </Button>
            <Button to="/changelog" appearance="flat" size="sm">
                Changelog
            </Button>
        </div>
    )
}
