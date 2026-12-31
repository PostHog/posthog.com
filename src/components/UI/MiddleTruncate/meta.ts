import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'Long text that keeps its start and end visible, such as a file path or an ID.',
    example: `
<MiddleTruncate endChars={12}>{fileName}</MiddleTruncate>
`,
    notes: ['It truncates only when its parent limits the width (`min-w-0` in a flex row).'],
}
