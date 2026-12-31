import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'Highlighted multi-line code with a file name, a copy button, and tabs.',
    example: `
<CodeBlock language="ts" fileName="analytics.ts" code={captureExample} highlightedLines={[3]} />
`,
    notes: [
        'One snippet: `code`: string (required), `language`, `fileName`, `label`: string, `highlightedLines`, `addedLines`, `removedLines`: readonly number[] (1-based)',
        'Many snippets (tabs): `snippets`: `readonly { id: string; code: string; language?; fileName?; label?; highlightedLines?; addedLines?; removedLines? }[]`, with `value`, `defaultValue`, `onValueChange(id: string)`',
        'Use `code` or `snippets`, not the two together. The tab text is `fileName`, then `label`, then the language name.',
    ],
    see: ['Snippet for inline code or a one-line command'],
}
