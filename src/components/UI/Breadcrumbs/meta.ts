import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'The path from the site root to the current page.',
    example: `
<Breadcrumbs items={[{ label: 'Docs', to: '/docs' }, { label: 'Product analytics', to: '/docs/product-analytics' }, 'Funnels']} />
`,
    notes: ['The last item is always the current page and never a link, even with `to`.'],
}
