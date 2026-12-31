import React from 'react'
import { Tabs } from 'components/UI/Tabs'
import type { ButtonAppearance } from 'components/UI/Button'
import { DemoRow, DemoRows } from 'components/UILibraryDocs/DemoLayout'

const appearances: { appearance: ButtonAppearance; label: string }[] = [
    { appearance: 'outline', label: 'outline · default' },
    { appearance: 'flat', label: 'flat' },
    { appearance: 'raised', label: 'raised' },
]

export default function TabsAppearances(): JSX.Element {
    return (
        <DemoRows>
            {appearances.map(({ appearance, label }) => (
                <DemoRow key={appearance} label={label}>
                    <Tabs
                        appearance={appearance}
                        aria-label={`${appearance} tabs`}
                        items={[
                            { value: 'trends', label: 'Trends' },
                            { value: 'funnels', label: 'Funnels' },
                            { value: 'retention', label: 'Retention' },
                        ]}
                    />
                </DemoRow>
            ))}
        </DemoRows>
    )
}
