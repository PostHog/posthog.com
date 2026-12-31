import React from 'react'
import { Tooltip } from 'components/UI/Tooltip'
import { Button } from 'components/UI/Button'

export default function WithoutArrow(): JSX.Element {
    return (
        <Tooltip content="Save this insight to your dashboard" showArrow={false}>
            <Button>Save insight</Button>
        </Tooltip>
    )
}
