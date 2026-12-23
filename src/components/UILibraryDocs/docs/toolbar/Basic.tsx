import React from 'react'
import { IconCopy, IconDownload, IconPencil, IconTrash } from '@posthog/icons'
import { Toolbar } from 'components/UI/Toolbar'

export default function ToolbarBasic(): JSX.Element {
    return (
        <Toolbar
            aria-label="Insight actions"
            className="w-fit"
            items={[
                { label: 'Edit', icon: <IconPencil /> },
                { label: 'Duplicate', icon: <IconCopy /> },
                { label: 'Export', icon: <IconDownload /> },
                'separator',
                { label: 'Delete', icon: <IconTrash />, disabled: true },
                'separator',
                { label: 'Docs', to: '/docs/product-analytics' },
            ]}
        />
    )
}
