import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'A fixed amount in a known range, such as a quota or a score.',
    example: `
<Meter label="Monthly events used" value={62} />
`,
    notes: ['With no `label`, give it an `aria-label`.'],
    see: ['Progress for a task that runs'],
}
