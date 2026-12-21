import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'Groups fields, validates them on submit, and gives their values as one object.',
    example: `
<Form onFormSubmit={(values) => saveSettings(String(values.name))}>
    <Input label="Project name" name="name" required />
    <Form.Submit>Save</Form.Submit>
</Form>
`,
    notes: ['Each control must have a `name` to be in `values`. Fields in a Form validate on submit, not on blur.'],
    see: ['Dialog onFormSubmit for a form in a dialog'],
}
