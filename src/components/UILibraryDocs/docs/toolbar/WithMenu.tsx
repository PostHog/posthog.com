import React from 'react'
import { IconCopy, IconPencil, IconShare } from '@posthog/icons'
import { Toolbar } from 'components/UI/Toolbar'

export default function ToolbarWithMenu(): JSX.Element {
    return (
        <Toolbar
            aria-label="Insight actions"
            className="w-fit"
            items={[
                { label: 'Edit', icon: <IconPencil /> },
                { label: 'Duplicate', icon: <IconCopy /> },
                'separator',
                {
                    label: 'Export',
                    items: [{ label: 'Export as PNG' }, { label: 'Export as CSV' }, { label: 'Export as JSON' }],
                },
                {
                    label: 'Share',
                    icon: <IconShare />,
                    items: [{ label: 'Copy link' }, { label: 'Add to dashboard' }, { label: 'Add to notebook' }],
                },
            ]}
        />
    )
}
