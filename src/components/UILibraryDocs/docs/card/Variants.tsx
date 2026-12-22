import React from 'react'
import { Card } from 'components/UI/Card'
import type { CardAppearance } from 'components/UI/Card'

const appearances: { appearance: CardAppearance; title: string; description: string }[] = [
    { appearance: 'solid', title: 'Solid', description: 'The default. Use it for most content.' },
    { appearance: 'glass', title: 'Glass', description: 'Translucent. Use it when the wallpaper should show through.' },
    { appearance: 'dashed', title: 'Dashed', description: 'Use it for a later or optional step.' },
]

export default function CardAppearances(): JSX.Element {
    return (
        <div className="grid gap-4 @xl:grid-cols-3">
            {appearances.map(({ appearance, title, description }) => (
                <Card key={appearance} appearance={appearance} title={title} description={description}>
                    <Card padding="sm" description="A nested card." />
                </Card>
            ))}
        </div>
    )
}
