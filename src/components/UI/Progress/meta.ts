import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'The progress of a task that runs.',
    example: `
<Progress label="Export events" value={60} />
`,
    notes: ['With no `label`, give it an `aria-label`.'],
    see: ['Meter for a fixed amount', 'Spinner when the progress is not known'],
}
