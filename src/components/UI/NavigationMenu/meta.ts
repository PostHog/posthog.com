import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'Site navigation with links and dropdown panels of links.',
    example: `
<NavigationMenu
    aria-label="Site"
    items={[{ label: 'Docs', items: [{ label: 'API', to: '/docs/api', description: 'REST reference' }] }, { label: 'Pricing', to: '/pricing' }]}
/>
`,
    notes: ['Panels hold links only, and each `to` in one panel must be unique (it is the React key).'],
    see: ['Menubar for menus of actions', 'Tabs for panels on one page'],
}
