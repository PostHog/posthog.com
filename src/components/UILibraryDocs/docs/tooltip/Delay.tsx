import React from 'react'
import { Button } from 'components/UI/Button'
import { Tooltip } from 'components/UI/Tooltip'

const OPEN_DELAY_MS = 600

export default function TooltipDelay(): JSX.Element {
    return (
        <Tooltip content={`Opens after ${OPEN_DELAY_MS} ms`} delay={OPEN_DELAY_MS}>
            <Button>Hover and wait</Button>
        </Tooltip>
    )
}
