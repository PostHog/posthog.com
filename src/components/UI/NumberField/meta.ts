import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'A number input with step buttons and a suffix.',
    example: `
<NumberField label="Seats" min={1} defaultValue={5} onValueChange={setSeats} />
`,
    notes: ['`className` styles the input group (default width `w-32`). With no `label`, pass `aria-label`.'],
}
