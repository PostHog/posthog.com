import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'A button that copies text and shows that it did.',
    example: `
<CopyButton text={apiKey} aria-label="Copy API key" tooltip />
`,
    notes: ['Other Button props apply (`tooltip`, `disabled`), but not `children` or `icon`.'],
}
