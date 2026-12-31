import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'Select one value from a list of four or more options.',
    example: `
<Select label="Region" options={regions} defaultValue="us" onValueChange={setRegion} />
`,
    notes: [
        '`className` styles the trigger. With no `label`, pass `aria-label`. One value only; for multiple values use `Combobox multiple`.',
    ],
    see: ['RadioGroup for two or three visible options', 'Combobox for search or many values'],
}
