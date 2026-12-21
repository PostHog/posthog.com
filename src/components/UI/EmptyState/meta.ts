import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'The content of a list, table, or search that has no results.',
    example: `
<EmptyState icon={<IconSearch />} title="No results found" description="Try a different search.">
    <Button onClick={clearSearch}>Clear search</Button>
</EmptyState>
`,
}
