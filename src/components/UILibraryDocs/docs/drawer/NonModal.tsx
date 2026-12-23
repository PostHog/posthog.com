import React from 'react'
import { Button } from 'components/UI/Button'
import { Drawer } from 'components/UI/Drawer'

const insightTypes = [
    { name: 'Trends', body: 'Count events and users over time.' },
    { name: 'Funnels', body: 'See where users drop off between steps.' },
    { name: 'Retention', body: 'See how many users come back.' },
]

export default function NonModal(): JSX.Element {
    return (
        <Drawer
            modal={false}
            swipeDirection="right"
            disablePointerDismissal
            className="w-80"
            trigger={<Button appearance="raised">Insight reference</Button>}
            title="Insight reference"
            description="The page stays active. Keep this panel open while you build your dashboard."
        >
            <dl className="m-0 flex flex-col gap-2 text-sm">
                {insightTypes.map((type) => (
                    <div key={type.name}>
                        <dt className="font-semibold">{type.name}</dt>
                        <dd className="m-0 text-secondary">{type.body}</dd>
                    </div>
                ))}
            </dl>
        </Drawer>
    )
}
