import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'A callout in the page content for a tip, a warning, or an error.',
    example: `
<Note color="warning" title="Check your plan">Session replay counts toward your quota.</Note>
`,
    notes: ['Use a status color when there is a status, and a palette color only for a message with no status.'],
    see: ['Banner for a notice at the top of a page or window'],
}
