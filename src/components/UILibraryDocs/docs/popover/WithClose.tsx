import React from 'react'
import { Button } from 'components/UI/Button'
import { Popover } from 'components/UI/Popover'

export default function PopoverWithClose(): JSX.Element {
    return (
        <Popover
            trigger={<Button>New feature</Button>}
            title="Session replay is on"
            description="This project now records sessions. Watch them in the replay tab."
            arrow={false}
            align="start"
            className="flex w-72 flex-col gap-1"
        >
            <div className="mt-2 flex justify-end">
                <Popover.Close size="sm" appearance="raised" variant="primary">
                    Got it
                </Popover.Close>
            </div>
        </Popover>
    )
}
