import React from 'react'
import { Button } from 'components/UI/Button'
import { Card } from 'components/UI/Card'
import { Input } from 'components/UI/Input'
import { Meter } from 'components/UI/Meter'
import { Section } from 'components/UI/Section'

export default function CardLevels(): JSX.Element {
    return (
        <Section.Root>
            <Section.Header>
                <Section.Title>A section</Section.Title>
                <Section.Description>
                    A flat border for a large region of a page, such as a long form. It does not change the card levels.
                </Section.Description>
            </Section.Header>
            <Card title="Level 1: a card" description="A raised pane of glass. Use it for a small group of content.">
                <Input label="Project name" defaultValue="Hogflix" />
                <Card padding="sm" description="Level 2: an inset well. Avoid a third level.">
                    <Meter value={62} label="Events this month" />
                </Card>
                <Card.Footer>
                    <Button>Cancel</Button>
                    <Button appearance="raised" variant="primary">
                        Save
                    </Button>
                </Card.Footer>
            </Card>
        </Section.Root>
    )
}
