import React from 'react'
import { Menu } from 'components/UI/Menu'
import { Menubar } from 'components/UI/Menubar'
import { DemoRow, DemoRows } from 'components/UILibraryDocs/DemoLayout'

const appearances = [
    { appearance: 'raised', label: 'raised · on window' },
    { appearance: 'outlined', label: 'outlined · flat region' },
    { appearance: 'plain', label: 'plain · in a card' },
] as const

export default function Surfaces(): JSX.Element {
    return (
        <DemoRows>
            {appearances.map(({ appearance, label }) => (
                <DemoRow key={appearance} label={label}>
                    <Menubar appearance={appearance} aria-label={`${appearance} insight commands`}>
                        <Menubar.Menu label="Insight">
                            <Menu.Item>Save insight</Menu.Item>
                            <Menu.Separator />
                            <Menu.Item>Export results</Menu.Item>
                        </Menubar.Menu>
                        <Menubar.Menu label="View">
                            <Menu.Item>Show dashboard</Menu.Item>
                        </Menubar.Menu>
                    </Menubar>
                </DemoRow>
            ))}
        </DemoRows>
    )
}
