import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'A yes/no choice that a form submits, alone or as a group of options.',
    example: `
<Checkbox label="Email me weekly reports" checked={checked} onCheckedChange={setChecked} />
`,
    notes: [
        'No `error` prop on a single Checkbox. Put it in a `Field` or a `CheckboxGroup` to show one.',
        'In a Form, a CheckboxGroup needs name to be in the values and to use validate.',
    ],
    see: ['Switch for a setting that applies immediately', 'Choicebox when options need a description'],
}
