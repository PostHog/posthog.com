import React from 'react'
import { Snippet } from 'components/UI/Snippet'
import type { ComponentDoc } from '../../types'
import Surfaces from './Surfaces'
import surfacesSource from '!!../../rawSourceLoader!./Surfaces.tsx?raw'
import Basic from './Basic'
import basicSource from '!!../../rawSourceLoader!./Basic.tsx?raw'
import Density from './Density'
import densitySource from '!!../../rawSourceLoader!./Density.tsx?raw'
import Footer from './Footer'
import Paginated from './Paginated'
import paginatedSource from '!!../../rawSourceLoader!./Paginated.tsx?raw'
import footerSource from '!!../../rawSourceLoader!./Footer.tsx?raw'
import Interactive from './Interactive'
import interactiveSource from '!!../../rawSourceLoader!./Interactive.tsx?raw'
import Sortable from './Sortable'
import sortableSource from '!!../../rawSourceLoader!./Sortable.tsx?raw'
import StickyHeader from './StickyHeader'
import stickyHeaderSource from '!!../../rawSourceLoader!./StickyHeader.tsx?raw'

export const doc: ComponentDoc = {
    slug: 'table',
    importPath: 'components/UI/Table',
    importNames: ['Table'],
    sourcePath: 'src/components/UI/Table',
    apiNote: 'Table is a site component. It accepts native table element props.',
    examples: [
        {
            id: 'basic',
            title: 'Basic table',
            description:
                'Use this for data in rows and columns. Table takes columns and rows. Set caption to name the table, and set rowHeader on the column that names each row. cell renders custom content.',
            Component: Basic,
            source: basicSource,
        },
        {
            id: 'surfaces',
            title: 'Surfaces',
            description:
                'Use raised (the default) on the window background. Use plain inside a card, so there is no box in a box. Use outlined in a Section or another flat region.',
            Component: Surfaces,
            source: surfacesSource,
        },
        {
            id: 'density',
            title: 'Density and stripes',
            description:
                'Use compact for data that people scan, such as event lists and long API tables. Use default for tables that people read, such as pricing and comparisons. Stripes tint alternate rows.',
            Component: Density,
            source: densitySource,
        },
        {
            id: 'interactive',
            title: 'Interactive rows',
            description: 'Move the pointer over a row to see its tint. Put links or buttons in the cells for actions.',
            Component: Interactive,
            source: interactiveSource,
        },
        {
            id: 'sortable',
            title: 'Sortable headers',
            description: 'Set sortable on a column. Table sorts the rows when the user clicks the header.',
            Component: Sortable,
            source: sortableSource,
        },
        {
            id: 'paginated',
            title: 'Sort with pages',
            description:
                'Give Table all the rows and a pageSize. Table sorts all the rows first, then shows one page with a Pagination control below. Do not cut the rows into pages yourself, because the sort would then apply to one page only. For rows that a server sorts and pages, pass sort and onSortChange, and use Pagination yourself.',
            Component: Paginated,
            source: paginatedSource,
        },
        {
            id: 'sticky-header',
            title: 'Sticky header',
            description:
                'Set stickyHeader and a maximum container height. The rows scroll below a header with a solid fill.',
            Component: StickyHeader,
            source: stickyHeaderSource,
        },
        {
            id: 'footer',
            title: 'Footer',
            description:
                'Use a footer for totals or a summary of each column. Set footer on a column. When a column has a footer, the table shows a footer row.',
            Component: Footer,
            source: footerSource,
        },
    ],
    notes: [
        <>
            Name the table with <Snippet.Inline>{'caption'}</Snippet.Inline> or{' '}
            <Snippet.Inline>{'aria-label'}</Snippet.Inline>, and set <Snippet.Inline>{'rowHeader'}</Snippet.Inline> on
            the column that names each row.
        </>,
        'Table sorts the rows of sortable columns, and pageSize splits them into pages. Filtering, number formats, and pages that come from a server are yours to supply.',
        <>
            Cell styles use <Snippet.Inline>{'!'}</Snippet.Inline> classes to beat prose table styles. Use{' '}
            <Snippet.Inline>{'!'}</Snippet.Inline> to override them, such as <Snippet.Inline>{'!px-0'}</Snippet.Inline>.
        </>,
    ],
    props: [
        {
            component: 'Table',
            rows: [
                {
                    name: 'columns',
                    type: '{ key; header; align?; sortable?; rowHeader?; cell?; footer?; sortValue?; className? }[]',
                    description: 'One entry for each column. The next table gives the fields. Required.',
                },
                { name: 'rows', type: 'Row[]', description: 'The data, one object for each row. Required.' },
                {
                    name: 'rowKey',
                    type: 'keyof Row | (row) => Key',
                    defaultValue: 'the row index',
                    description: 'The React key of each row.',
                },
                {
                    name: 'defaultSort',
                    type: "{ key: string; direction: 'ascending' | 'descending' }",
                    description: 'The sort at the start.',
                },
                {
                    name: 'pageSize',
                    type: 'number',
                    description:
                        'The number of rows on one page. Table sorts all rows, shows one page, and adds a Pagination control. Set rowKey when you use pages.',
                },
                {
                    name: 'sort',
                    type: "{ key: string; direction: 'ascending' | 'descending' } | null",
                    description:
                        'The sort that the headers show, for rows that you sort yourself, for example on a server. With sort, Table does not change the order of the rows. Pass null for no sort.',
                },
                {
                    name: 'onSortChange',
                    type: '(sort) => void',
                    description: 'Runs when the user clicks a sortable header. It gets the new sort.',
                },
                { name: 'caption', type: 'ReactNode', description: 'A caption above the table.' },
                { name: 'empty', type: 'ReactNode', description: 'Shows in one row when there are no rows.' },
                {
                    name: 'appearance',
                    type: "'plain' | 'outlined' | 'raised'",
                    defaultValue: "'raised'",
                    description:
                        'Sets the scroll container surface. Plain has no border or fill. Raised adds elevation.',
                },
                {
                    name: 'density',
                    type: "'compact' | 'default'",
                    defaultValue: "'default'",
                    description: 'Sets vertical cell padding.',
                },
                {
                    name: 'striped',
                    type: 'boolean',
                    defaultValue: 'false',
                    description: 'Adds a tint to alternate body rows.',
                },
                {
                    name: 'interactive',
                    type: 'boolean',
                    defaultValue: 'false',
                    description: 'Adds a tint on body row hover.',
                },
                {
                    name: 'stickyHeader',
                    type: 'boolean',
                    defaultValue: 'false',
                    description: 'Keeps the header at the top of the scroll container.',
                },
                {
                    name: 'containerProps',
                    type: 'HTMLAttributes<HTMLDivElement>',
                    description:
                        'Sets scroll container attributes, className, and style. Set its maximum height for vertical scroll.',
                },
                {
                    name: '...props',
                    type: 'TableHTMLAttributes<HTMLTableElement>',
                    description: 'All other props, such as className and aria-label, go to the table element.',
                },
            ],
        },
        {
            component: 'Table columns entry',
            rows: [
                {
                    name: 'key',
                    type: 'string',
                    description: 'The name of the column. It is also the row field that the cell shows. Required.',
                },
                { name: 'header', type: 'ReactNode', description: 'The content of the header cell. Required.' },
                {
                    name: 'align',
                    type: "'start' | 'center' | 'end'",
                    description: 'Aligns the header, the cells, and the footer of the column.',
                },
                {
                    name: 'sortable',
                    type: 'boolean',
                    description: 'Lets the user sort the rows by this column with a click on the header.',
                },
                {
                    name: 'rowHeader',
                    type: 'boolean',
                    description: 'Makes the cells of the column row headers.',
                },
                {
                    name: 'cell',
                    type: '(row) => ReactNode',
                    defaultValue: 'the row value at key',
                    description: 'Renders the content of each cell.',
                },
                {
                    name: 'footer',
                    type: 'ReactNode',
                    description:
                        'The content of the footer cell, such as a total. When a column has a footer, the table shows a footer row.',
                },
                { name: 'sortValue', type: '(row) => unknown', description: 'Gives the value to sort by.' },
                { name: 'className', type: 'string', description: 'Classes for the cells of the column.' },
            ],
        },
    ],
}
