import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'A menu that opens on right-click or long press on its children.',
    example: `
<ContextMenu items={[{ label: 'Copy link', onClick: copyLink }, 'separator', { label: 'Open docs', to: '/docs' }]}>
    <InsightCard insight={insight} />
</ContextMenu>
`,
    notes: [
        'In an entry, `items` makes a submenu, `checked` or `onCheckedChange` makes a checkbox item, and `to` makes a link item.',
    ],
    see: ['Menu for a menu that opens from a button'],
}
