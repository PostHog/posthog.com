import React from 'react'
import { Tabs } from 'components/UI/Tabs'

export default function TabsVertical(): JSX.Element {
    return (
        <Tabs
            orientation="vertical"
            aria-label="Project settings"
            items={[
                { value: 'general', label: 'General', content: 'The general panel.' },
                { value: 'billing', label: 'Billing', content: 'The billing panel.' },
                { value: 'danger', label: 'Danger zone', disabled: true },
            ]}
        />
    )
}
