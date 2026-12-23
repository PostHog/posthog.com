import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'A list of sections that open and close, one open at a time by default.',
    example: `
<Accordion multiple defaultValue={['free']}>
    <Accordion.Item value="free" title="Is there a free tier?">Yes. Every product has one.</Accordion.Item>
    <Accordion.Item value="eu" title="Is there EU hosting?">Yes.</Accordion.Item>
</Accordion>
`,
    see: ['Collapsible for one region'],
}
