import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'An on/off setting that applies immediately.',
    example: `
<Switch label="Session replay" checked={enabled} onCheckedChange={setEnabled} />
`,
    notes: ['No `error` prop. With no `label`, pass `aria-label`.'],
    see: ['Checkbox for a value that a form submits'],
}
