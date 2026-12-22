import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'Nested items that open and close, with selection, checkboxes, or links.',
    example: `
<Tree aria-label="Products" items={products} selectionMode="single" defaultExpanded={['product-analytics']} onSelectedChange={setSelected} />
`,
    notes: ['`aria-label` or `aria-labelledby` is necessary. Do not put buttons or links in a row.'],
}
