import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'Label, description, and error around a control that has no field text props of its own.',
    example: `
<Field label="Email" description="We send the invoice here." error={emailError} name="email">
    <Field.Control type="email" required />
</Field>
`,
    notes: [
        '`Input`, `Textarea`, `Select`, and the other form controls make their own Field from field text. Use `Field` only for a control that has no field text props.',
    ],
    see: ['Fieldset for a group of controls', 'Form for submit and validation'],
    internal: ['inField', 'inGroupField'],
}
