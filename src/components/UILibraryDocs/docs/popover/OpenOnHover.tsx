import React from 'react'
import { Button } from 'components/UI/Button'
import { Popover } from 'components/UI/Popover'

export default function PopoverOpenOnHover(): JSX.Element {
    return (
        <Popover
            trigger={<Button appearance="flat">new-onboarding-flow</Button>}
            title="new-onboarding-flow"
            description="A feature flag that is on for 25% of users. The last change was 3 days ago."
            openOnHover
            delay={200}
            closeDelay={150}
            className="w-72"
        />
    )
}
