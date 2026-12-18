import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'Select a value or a range by dragging.',
    example: `
<Slider label="Sample rate" defaultValue={40} onValueChange={setRate} />
`,
    notes: ['An array value makes a range with one thumb for each number. With no `label`, pass `aria-label`.'],
    see: ['NumberField for an exact number'],
}
