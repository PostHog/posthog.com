import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'A group of related controls with a legend.',
    example: `
<Fieldset legend="Billing address">
    <Input label="Street" name="street" />
    <Input label="City" name="city" />
</Fieldset>
`,
    see: ['Field for one control'],
}
