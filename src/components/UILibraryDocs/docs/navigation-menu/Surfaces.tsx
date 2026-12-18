import React from 'react'
import { NavigationMenu } from 'components/UI/NavigationMenu'
import { DemoRow, DemoRows } from 'components/UILibraryDocs/DemoLayout'

const appearances = [
    { appearance: 'raised', label: 'raised · on window' },
    { appearance: 'outlined', label: 'outlined · flat region' },
    { appearance: 'plain', label: 'plain · in a card' },
] as const

const items = [
    {
        label: 'Products',
        items: [
            { label: 'Product analytics', to: '/product-analytics' },
            { label: 'Session replay', to: '/session-replay' },
        ],
    },
    {
        label: 'Company',
        items: [
            { label: 'About', to: '/about' },
            { label: 'Careers', to: '/careers' },
        ],
    },
]

export default function Surfaces(): JSX.Element {
    return (
        <DemoRows>
            {appearances.map(({ appearance, label }) => (
                <DemoRow key={appearance} label={label}>
                    <NavigationMenu
                        items={items}
                        appearance={appearance}
                        aria-label={`${appearance} product navigation`}
                    />
                </DemoRow>
            ))}
        </DemoRows>
    )
}
