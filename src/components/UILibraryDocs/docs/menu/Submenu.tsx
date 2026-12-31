import React from 'react'
import { Menu } from 'components/UI/Menu'

export default function MenuSubmenu(): JSX.Element {
    return (
        <Menu
            label="Insight"
            items={[
                { label: 'Duplicate' },
                { label: 'Move to', items: [{ label: 'Product analytics' }, { label: 'Web analytics' }] },
            ]}
        />
    )
}
