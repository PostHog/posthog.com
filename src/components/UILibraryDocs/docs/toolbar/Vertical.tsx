import React from 'react'
import { IconCopy, IconDownload, IconPencil, IconTrash } from '@posthog/icons'
import { Toolbar } from 'components/UI/Toolbar'

export default function VerticalToolbar(): JSX.Element {
    return (
        <div className="flex items-start gap-4">
            <Toolbar
                orientation="vertical"
                aria-label="Insight actions"
                items={[
                    { label: 'Edit', icon: <IconPencil /> },
                    { label: 'Duplicate', icon: <IconCopy /> },
                    { label: 'Export', icon: <IconDownload /> },
                    'separator',
                    { label: 'Delete', icon: <IconTrash />, disabled: true },
                ]}
            />
            <div className="flex h-36 min-w-0 flex-1 items-center justify-center rounded-md border border-dashed border-[rgb(var(--text-primary)/0.2)] text-13 text-secondary">
                Insight canvas
            </div>
        </div>
    )
}
