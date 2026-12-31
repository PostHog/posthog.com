import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'Large selectable cards, for options that need a description.',
    example: `
<Choicebox
    aria-label="Plan"
    value={plan}
    onValueChange={setPlan}
    options={[{ value: 'free', label: 'Free', description: '1M events per month' }, { value: 'team', label: 'Team', description: '$20 per month' }]}
/>
`,
    notes: ['No `label` prop and no field text. Give it `aria-label`, or put it in a `Fieldset`.'],
    see: ['RadioGroup or CheckboxGroup for short options'],
}
