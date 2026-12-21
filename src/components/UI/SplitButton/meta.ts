import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'A main action with a menu of close alternatives.',
    example: `
<SplitButton onClick={save} items={[{ label: 'Save as draft', onClick: saveDraft }]}>Save</SplitButton>
`,
    notes: [
        'The other `Button` props go to the main button: `onClick`, `icon`, `loading`, `disabled` (disables both buttons)',
        'The main button cannot be a link (no `to`).',
    ],
    see: ['Menu when no action is the main one'],
}
