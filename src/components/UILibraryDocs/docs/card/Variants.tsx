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
                <Card.Root key={appearance} appearance={appearance}>
                    <Card.Header>
                        <Card.Title>{title}</Card.Title>
                        <Card.Description>{description}</Card.Description>
                    </Card.Header>
                    <Card.Root padding="sm">
                        <Card.Title>Hogflix</Card.Title>
                        <Card.Description>A nested card.</Card.Description>
                    </Card.Root>
                </Card.Root>
            ))}
        </div>
    )
}
