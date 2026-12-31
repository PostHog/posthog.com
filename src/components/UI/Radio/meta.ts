import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'One choice from two or three visible options.',
    example: `
<RadioGroup label="Billing period" options={['Monthly', 'Annual']} defaultValue="Monthly" onValueChange={setPeriod} />
`,
    notes: ['A `Radio` works only in a `RadioGroup`. With no `label` on the group, pass `aria-label`.'],
    see: [
        'Select for four or more options',
        'Choicebox when options need a description',
        'ToggleGroup for a view switch',
    ],
}
