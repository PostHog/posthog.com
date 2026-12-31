import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'A rare container with a header, for content that a Card does not fit. Parts only.',
    example: `
<Section.Root>
    <Section.Header>
        <Section.Title>Billing</Section.Title>
        <Section.Description>Change your plan and your payment method.</Section.Description>
    </Section.Header>
    {fields}
</Section.Root>
`,
    notes: [
        'Parts only: `Section` is not callable. `Section.Root`, `Section.Header`, `Section.Title`, `Section.Description`, `Section.Footer`.',
    ],
}
