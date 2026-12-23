import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'A scroll container with the site scrollbars.',
    example: `
<ScrollArea className="h-40" aria-label="Recent events">{events}</ScrollArea>
`,
    notes: ['It scrolls only when `className` limits its size (`h-40`, `max-h-64`). Give it an `aria-label`.'],
}
