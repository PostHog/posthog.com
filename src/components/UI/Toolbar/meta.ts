import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'A row of buttons, links, and menus with arrow-key navigation.',
    example: `
<Toolbar
    aria-label="Insight actions"
    items={[{ label: 'Edit', icon: <IconPencil />, onClick: edit }, 'separator', { label: 'Docs', to: '/docs' }, { label: 'More', items: [{ label: 'Delete', onClick: remove }] }]}
/>
`,
    notes: [
        'An entry with an `icon` shows only the icon; its `label` (a string) is the accessible name. A button or a link entry also shows it as the tooltip; a menu entry does not.',
    ],
}
