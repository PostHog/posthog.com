import React, { useState } from 'react'
import { Banner } from 'components/UI/Banner'
import { Button } from 'components/UI/Button'

export default function Dismissible(): JSX.Element {
    const [round, setRound] = useState(0)
    return (
        <div className="flex flex-col items-start gap-3">
            <Banner
                key={`maintenance-${round}`}
                color="warning"
                title="Scheduled maintenance"
                onDismiss={() => undefined}
            >
                Ingestion pauses for 10 minutes at 00:00 UTC on Sunday. No events are lost.
            </Banner>
            <Banner key={`ai-${round}`} color="brand" onDismiss={() => undefined}>
                PostHog AI can now write SQL insights for you.
            </Banner>
            <Button onClick={() => setRound(round + 1)}>Show notices again</Button>
        </div>
    )
}
