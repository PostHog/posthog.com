import React from 'react'
import { Combobox } from 'components/UI/Combobox'
import { DemoRow, DemoRows } from 'components/UILibraryDocs/DemoLayout'
const items = ['First', 'Second', 'Third']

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
                    <Combobox
                        size={size}
                        className="w-full max-w-xs"
                        options={items}
                        aria-label={`${size} options`}
                        placeholder="Choose an option"
                    />
                </DemoRow>
            ))}
        </DemoRows>
    )
}
