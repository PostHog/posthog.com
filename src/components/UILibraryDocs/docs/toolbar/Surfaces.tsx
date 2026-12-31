import React from 'react'
import { Toolbar } from 'components/UI/Toolbar'
import { DemoRow, DemoRows } from 'components/UILibraryDocs/DemoLayout'

const appearances = [
    { appearance: 'raised', label: 'raised · on window' },
    { appearance: 'outlined', label: 'outlined · flat region' },
    { appearance: 'plain', label: 'plain · in a card' },
] as const

const items = [{ label: 'Save insight' }, { label: 'Export' }, 'separator', { label: 'Share' }] as const

export default function Surfaces(): JSX.Element {
    return (
        <DemoRows>
            {appearances.map(({ appearance, label }) => (
                <DemoRow key={appearance} label={label}>
                    <Toolbar appearance={appearance} aria-label={`${appearance} insight controls`} items={items} />
                </DemoRow>
            ))}
        </DemoRows>
    )
}
