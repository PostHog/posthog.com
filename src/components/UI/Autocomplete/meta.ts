import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'A text input with suggestions. The value is free text.',
    example: `
<Autocomplete label="Search the docs" options={pageTitles} icon={<IconSearch />} onValueChange={setQuery} />
`,
    notes: ['The value is free text; the options are only suggestions. Use `Combobox` to select one of a list.'],
    see: ['Combobox to select a value from the list', 'SearchInput for a search field with no suggestions'],
}
