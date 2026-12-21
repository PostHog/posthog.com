import React from 'react'
import { Select } from 'components/UI/Select'
import { DemoRow, DemoRows } from 'components/UILibraryDocs/DemoLayout'

const products = ['Product analytics', 'Session replay', 'Feature flags']

const sizes = [
    { size: 'sm', label: 'sm · dense UI' },
    { size: 'md', label: 'md · default' },
    { size: 'lg', label: 'lg · hero field' },
] as const

export default function Sizes(): JSX.Element {
    return (
        <DemoRows>
            {sizes.map(({ size, label }) => (
                <DemoRow key={size} label={label}>
                    <Select
                        size={size}
                        options={products}
                        defaultValue="Product analytics"
                        aria-label={`${size} product`}
                    />
                </DemoRow>
            ))}
        </DemoRows>
    )
}
