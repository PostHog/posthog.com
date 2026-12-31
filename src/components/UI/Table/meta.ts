import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'Rows and columns of data, with sort, pages, and a footer.',
    example: `
<Table
    columns={[{ key: 'name', header: 'Event', rowHeader: true }, { key: 'count', header: 'Count', align: 'end', sortable: true }]}
    rows={events}
    rowKey="name"
    defaultSort={{ key: 'count', direction: 'descending' }}
/>
`,
    notes: [
        'A controlled `sort` does not sort the rows; sort them yourself. Any `footer` on a column adds a footer row.',
        'Use the raised appearance on a window, plain in a card, and outlined in a Section. Toolbar, Menubar, and NavigationMenu follow the same rule.',
        'With pageSize, give rowKey when rows can change order.',
    ],
    see: ['EmptyState for the empty prop'],
}
