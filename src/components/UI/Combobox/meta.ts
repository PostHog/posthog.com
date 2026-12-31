import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'Select one or many values from a list that the user filters by typing.',
    example: `
<Combobox label="Product" options={products} placeholder="e.g. Feature flags" value={product} onValueChange={setProduct} />
`,
    notes: [
        'With `multiple`, `value` and `defaultValue` are arrays and `onValueChange` gets an array. Without it, they are one value or `null`.',
        'Option `label` must be a string, because the user types to filter. Single `onValueChange` gets `null` when the user clears the field.',
    ],
    see: ['Select for a short list with no search', 'Autocomplete for free text with suggestions'],
}
