import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'Move between pages of results.',
    example: `
<Pagination page={page} pageCount={12} onPageChange={setPage} />
`,
    notes: ['With no `onPageChange` and no `to`, all buttons are disabled.'],
}
