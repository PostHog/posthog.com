import React from 'react'
import { IconGear, IconPencil, IconShare, IconTrash } from '@posthog/icons'
import { Button } from 'components/UI/Button'
import { Menu } from 'components/UI/Menu'

export default function MenuItems(): JSX.Element {
    return (
        <Menu
            trigger={<Button icon={<IconGear />}>Options</Button>}
            items={[
                { label: 'Rename', icon: <IconPencil />, shortcut: ['meta', 'r'] },
                { label: 'Share', icon: <IconShare /> },
                'separator',
                { label: 'Delete', icon: <IconTrash />, disabled: true },
            ]}
        />
    )
}
