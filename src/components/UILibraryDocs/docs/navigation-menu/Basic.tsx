import React from 'react'
import { NavigationMenu } from 'components/UI/NavigationMenu'

export default function NavigationMenuBasic(): JSX.Element {
    return (
        <NavigationMenu
            aria-label="Site"
            items={[
                {
                    label: 'Products',
                    items: [
                        {
                            label: 'Product analytics',
                            description: 'Trends, funnels, and retention',
                            to: '/product-analytics',
                        },
                        {
                            label: 'Session replay',
                            description: 'Watch how people use your product',
                            to: '/session-replay',
                        },
                    ],
                },
                {
                    label: 'Docs',
                    items: [
                        { label: 'Install PostHog', to: '/docs/getting-started/install' },
                        { label: 'SDKs', to: '/docs/libraries' },
                        { label: 'API', to: '/docs/api' },
                    ],
                },
                { label: 'Pricing', to: '/pricing' },
            ]}
        />
    )
}
