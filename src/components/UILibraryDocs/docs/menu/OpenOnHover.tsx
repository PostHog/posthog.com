import React from 'react'
import { Menu } from 'components/UI/Menu'

export default function MenuOpenOnHover(): JSX.Element {
    return (
        <Menu
            label="Products"
            openOnHover
            delay={150}
            closeDelay={200}
            items={[
                { label: 'Product analytics', to: '/product-analytics' },
                { label: 'Session replay', to: '/session-replay' },
                { label: 'Feature flags', to: '/feature-flags' },
            ]}
        />
    )
}
