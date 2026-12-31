import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'A single-line text input with field text, prefix, and suffix.',
    example: `
<Input label="Work email" name="email" type="email" required value={email} onValueChange={setEmail} />
`,
    notes: [
        'A control with no `label` and no `description` mounts again when its first `error` shows, and loses focus. Give it a `label` if it can show an `error`.',
        'Match the size of the buttons beside the field. This applies to each form control.',
    ],
    see: ['Textarea for more than one line', 'NumberField for a number', 'SearchInput for search'],
}
