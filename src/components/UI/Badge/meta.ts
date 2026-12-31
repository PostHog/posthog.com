import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'A short label to read: a status, a plan, or a category.',
    example: `
<Badge color="success" appearance="soft">Beta</Badge>
`,
    notes: [
        '`size="inline"` scales with the text around it; use it in a sentence.',
        'Use solid for one label that must stand out and soft when there are many.',
    ],
    see: ['Chip for a label the user acts on or opens'],
}
