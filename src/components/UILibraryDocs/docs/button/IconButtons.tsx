import React from 'react'
import { IconCopy, IconGear, IconPlus, IconTrash } from '@posthog/icons'
import { Button } from 'components/UI/Button'
import { DemoRow, DemoRows } from 'components/UILibraryDocs/DemoLayout'

export default function IconButtons(): JSX.Element {
    return (
        <DemoRows>
            <DemoRow label="Sizes">
                {(['sm', 'md', 'lg'] as const).map((size) => (
                    <Button key={size} tooltip aria-label={`Settings, ${size}`} icon={<IconGear />} size={size} />
                ))}
            </DemoRow>
            <DemoRow label="Variants">
                <Button tooltip aria-label="Copy" icon={<IconCopy />} />
                <Button tooltip aria-label="Add" icon={<IconPlus />} variant="primary" />
                <Button tooltip aria-label="Delete" icon={<IconTrash />} variant="danger" />
            </DemoRow>
            <DemoRow label="States">
                <Button tooltip aria-label="Copy unavailable" icon={<IconCopy />} disabled />
                <Button tooltip aria-label="Copy in progress" icon={<IconCopy />} loading />
            </DemoRow>
        </DemoRows>
    )
}
