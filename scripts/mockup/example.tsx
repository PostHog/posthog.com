import React from 'react'
import { IconPlus } from '@posthog/icons'
import OSButton from 'components/OSButton'
import { Avatar } from 'components/UI/Avatar'

export default function Mockup(): JSX.Element {
    return (
        <div className="p-6 flex flex-col gap-4">
            <div className="flex gap-2 items-center">
                <OSButton variant="primary" size="md">
                    Primary
                </OSButton>
                <OSButton variant="secondary" size="md" icon={<IconPlus />}>
                    Secondary
                </OSButton>
                <OSButton variant="default" size="sm">
                    Default
                </OSButton>
            </div>
            <Avatar.Group>
                {['JW', 'SK', 'EL'].map((initials) => (
                    <Avatar.Root key={initials} size="lg">
                        <Avatar.Fallback>{initials}</Avatar.Fallback>
                    </Avatar.Root>
                ))}
            </Avatar.Group>
        </div>
    )
}
