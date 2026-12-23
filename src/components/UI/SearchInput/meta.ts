import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'A search field with an icon, a clear button, and a shortcut hint.',
    example: `
<SearchInput aria-label="Find an event" placeholder="Search events" value={query} onValueChange={setQuery} loading={isSearching} />
`,
    see: ['Autocomplete for suggestions', 'Combobox to select a value'],
}
