import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'Code in a sentence, or a one-line command with a copy button.',
    example: `
<Snippet text="pnpm add posthog-js" />
`,
    notes: ['For highlighted or multi-line code with a file name, use `CodeBlock`.'],
    see: ['CodeBlock for multi-line code'],
}
