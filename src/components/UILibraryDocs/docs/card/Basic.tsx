import React from 'react'
import { IconRewindPlay } from '@posthog/icons'
import { Button } from 'components/UI/Button'
import { Card } from 'components/UI/Card'

export default function CardBasic(): JSX.Element {
    return (
        <Card
            className="max-w-md"
            title="Session replay"
            icon={<IconRewindPlay className="text-yellow" />}
            description="Watch recordings of real user sessions to see where people get stuck."
        >
            <Card.Footer>
                <Button>Learn more</Button>
                <Button appearance="raised" variant="primary">
                    Turn on
                </Button>
            </Card.Footer>
        </Card>
    )
}
