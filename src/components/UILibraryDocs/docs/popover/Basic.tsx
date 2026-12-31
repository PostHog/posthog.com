import React from 'react'
import { IconInfo } from '@posthog/icons'
import { Button } from 'components/UI/Button'
import { Popover } from 'components/UI/Popover'

export default function PopoverBasic(): JSX.Element {
    return (
        <Popover
            trigger={<Button icon={<IconInfo />}>What is this?</Button>}
            title="Feature flags"
            description="Roll out features to specific users or groups, and roll them back without a deploy."
            className="w-72"
        />
    )
}
