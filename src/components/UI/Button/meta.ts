import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary:
        'The button for each action and each link that looks like a button, with icon, loading, tooltip, and confirm.',
    example: `
<Button variant="primary" icon={<IconPlus />} loading={saving} onClick={createInsight}>New insight</Button>
`,
    notes: [
        'Icon and no children makes a square icon button; it must have `aria-label`. With `to` it is a link: `loading`, `confirm`, and `disabled` are not available.',
        'One primary button for each section. Use danger only on the final destructive act. md is the default size, sm goes in toolbars, table rows, and cards, and lg is for a hero.',
    ],
    see: [
        'FloatingButton over media',
        'SplitButton for a main action with alternatives',
        'Toggle for a pressed state',
        'CopyButton to copy text',
    ],
    internal: ['asButton'],
}
