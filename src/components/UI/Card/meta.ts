import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'The default container, with an optional title bar and status bar.',
    example: `
<Card title="Session replay" icon={<IconRewindPlay />} description="Watch how users move through your product.">
    <Card.Footer><Button to="/session-replay">Learn more</Button></Card.Footer>
</Card>
`,
    notes: ['Use padding md, or none for content that goes edge to edge.'],
    see: ['Section for the rare container with no card look'],
    internal: ['CardLevelBoundary', 'CardAppearanceContext'],
}
