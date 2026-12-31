import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'Interactive content anchored to a trigger.',
    example: `
<Popover trigger={<Button>What is this?</Button>} title="Feature flags" description="Roll out features to some users.">
    <Popover.Close>Got it</Popover.Close>
</Popover>
`,
    see: ['Tooltip for a short text hint', 'PreviewCard for a link preview', 'Menu for a list of actions'],
}
