import React from 'react'
import { ContextMenu } from 'components/UI/ContextMenu'

export default function ContextMenuBasic(): JSX.Element {
    return (
        <ContextMenu
            className="flex h-28 w-full select-none items-center justify-center rounded border border-dashed border-primary text-sm text-secondary"
            items={[
                { label: 'Open in new window' },
                { label: 'Copy link' },
                'separator',
                { label: 'Delete', disabled: true },
            ]}
        >
            Right-click here
        </ContextMenu>
    )
}
