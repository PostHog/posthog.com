import React from 'react'
import { Tabs } from 'components/UI/Tabs'

export default function TabsHorizontal(): JSX.Element {
    return (
        <Tabs
            aria-label="Product details"
            items={[
                { value: 'overview', label: 'Overview', content: 'The overview panel.' },
                {
                    value: 'pricing',
                    label: 'Pricing',
                    content: (
                        <div className="flex flex-col gap-2">
                            <p className="m-0">The pricing panel is taller than the others.</p>
                            <p className="m-0">
                                Every product has a free tier, and you pay only for what you use after it.
                            </p>
                            <p className="m-0">Switch tabs to see the height change.</p>
                        </div>
                    ),
                },
                { value: 'docs', label: 'Docs', content: 'The docs panel.' },
            ]}
        />
    )
}
