import React from 'react'
import { cn } from '../../../utils'
import { insetFocusRing, neutralHover, neutralPress, surfaceAppearances } from '../styles'
import type { SurfaceAppearance } from '../styles'
import { withClassName } from '../utils'
import { Pagination } from '../Pagination'

export type TableDensity = 'compact' | 'default'
export type TableSort = 'ascending' | 'descending' | 'none'
export type TableAlign = 'start' | 'center' | 'end'

export type TableRootProps = React.TableHTMLAttributes<HTMLTableElement> & {
    appearance?: SurfaceAppearance
    density?: TableDensity
    striped?: boolean
    interactive?: boolean
    stickyHeader?: boolean
    containerProps?: React.HTMLAttributes<HTMLDivElement>
}

export type TableHeadProps = Omit<React.ThHTMLAttributes<HTMLTableCellElement>, 'align'> & {
    align?: TableAlign
    sort?: TableSort
    onSort?: () => void
}

export type TableCellProps = Omit<React.TdHTMLAttributes<HTMLTableCellElement>, 'align'> & {
    align?: TableAlign
}

type TableContextValue = { density: TableDensity; stickyHeader: boolean; appearance: SurfaceAppearance }

const TableContext = React.createContext<TableContextValue>({
    density: 'default',
    stickyHeader: false,
    appearance: 'raised',
})

const alignment = { start: 'text-start', center: 'text-center', end: 'text-end' }

const cellBase = '!border-t-0 !border-[rgb(var(--text-primary)/0.14)] !align-middle'

const cellPadding: Record<TableDensity, string> = {
    default: '!px-3 !py-2.5',
    compact: '!px-3 !py-1',
}

const headStyles = {
    col: '!text-13 font-semibold text-secondary',
    row: '!text-sm font-medium text-primary',
}

const stripedRows = '[:where(&>tbody>tr:nth-child(even))]:bg-[rgb(var(--text-primary)/0.035)]'

const rowHover = '[:where(&>tbody>tr:hover>*)]:bg-[rgb(var(--text-primary)/0.05)]'

const stickyHeaderFill = 'sticky top-0 z-10 !bg-primary'

const stickyHeaderTints: Record<SurfaceAppearance, string> = {
    plain: '',
    outlined: '',
    raised: 'bg-[image:linear-gradient(rgb(255_255_255/0.6),rgb(255_255_255/0.6))] dark:bg-[image:linear-gradient(rgb(255_255_255/0.06),rgb(255_255_255/0.06))]',
}

const sortButton = `group/sort -mx-1.5 -my-1 inline-flex max-w-[calc(100%+0.75rem)] items-center gap-1 rounded px-1.5 py-1 ${neutralHover} hover:text-primary ${neutralPress} ${insetFocusRing}`

const Root = React.forwardRef<HTMLTableElement, TableRootProps>(function TableRoot(
    {
        appearance = 'raised',
        density = 'default',
        striped = false,
        interactive = false,
        stickyHeader = false,
        containerProps = {},
        className,
        ...props
    },
    ref
) {
    const { className: containerClassName, ...scrollProps } = containerProps
    const context = React.useMemo(() => ({ density, stickyHeader, appearance }), [density, stickyHeader, appearance])
    return (
        <TableContext.Provider value={context}>
            <div
                className={cn(
                    surfaceAppearances[appearance],
                    'flex flex-col overflow-hidden text-primary',
                    containerClassName
                )}
            >
                <div
                    tabIndex={0}
                    {...scrollProps}
                    className={cn('min-h-0 overflow-auto rounded-[inherit]', insetFocusRing)}
                >
                    <table
                        {...props}
                        ref={ref}
                        className={cn(
                            'm-0 w-full border-separate border-spacing-0 text-sm',
                            striped && stripedRows,
                            interactive && rowHover,
                            className
                        )}
                    />
                </div>
            </div>
        </TableContext.Provider>
    )
})

const Header = React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(
    function TableHeader({ className, ...props }, ref) {
        const { stickyHeader, appearance } = React.useContext(TableContext)
        return (
            <thead
                {...props}
                ref={ref}
                className={cn(
                    '!bg-transparent [&>tr>th]:border-b',
                    stickyHeader && cn(stickyHeaderFill, stickyHeaderTints[appearance]),
                    className
                )}
            />
        )
    }
)

function SortIcon({ sort }: { sort: TableSort }): JSX.Element {
    const idle = 'opacity-30 transition-opacity duration-150 group-hover/sort:opacity-60 motion-reduce:transition-none'
    return (
        <svg aria-hidden="true" viewBox="0 0 8 12" className="h-3 w-2 shrink-0 fill-current">
            <path d="M4 1.5 7 5H1z" className={sort === 'ascending' ? undefined : idle} />
            <path d="M4 10.5 1 7h6z" className={sort === 'descending' ? undefined : idle} />
        </svg>
    )
}

const Head = React.forwardRef<HTMLTableCellElement, TableHeadProps>(function TableHead(
    { align = 'start', sort, onSort, className, children, scope = 'col', ...props },
    ref
) {
    const { density } = React.useContext(TableContext)
    const rowHeader = scope === 'row' || scope === 'rowgroup'
    const sorted = sort === 'ascending' || sort === 'descending'
    const label = sort ? (
        <>
            <span className="min-w-0">{children}</span>
            <SortIcon sort={sort} />
        </>
    ) : (
        children
    )
    const labelLayout = cn('items-center gap-1', align === 'end' && 'flex-row-reverse')

    return (
        <th
            {...props}
            ref={ref}
            scope={scope}
            aria-sort={sort}
            className={cn(
                cellBase,
                cellPadding[density],
                '!table-cell !opacity-100',
                rowHeader ? headStyles.row : headStyles.col,
                sorted && 'text-primary',
                alignment[align],
                className
            )}
        >
            {onSort ? (
                <button type="button" onClick={onSort} className={cn(sortButton, labelLayout)}>
                    {label}
                </button>
            ) : sort ? (
                <span className={cn('inline-flex max-w-full', labelLayout)}>{label}</span>
            ) : (
                label
            )}
        </th>
    )
})

const Cell = React.forwardRef<HTMLTableCellElement, TableCellProps>(function TableCell(
    { align = 'start', className, ...props },
    ref
) {
    const { density } = React.useContext(TableContext)
    return (
        <td
            {...props}
            ref={ref}
            className={cn(cellBase, cellPadding[density], '!text-sm tabular-nums', alignment[align], className)}
        />
    )
})

export type TableSortState = { key: string; direction: Exclude<TableSort, 'none'> }

export type TableSortOptions<Row> = {
    defaultSort?: TableSortState
    sort?: TableSortState | null
    onSortChange?: (sort: TableSortState) => void
    values?: Record<string, ((row: Row) => unknown) | undefined>
}

function compareValues(first: unknown, second: unknown): number {
    if (typeof first === 'number' && typeof second === 'number') return first - second
    return String(first ?? '').localeCompare(String(second ?? ''), undefined, { numeric: true })
}

export function useTableSort<Row>(
    rows: readonly Row[],
    { defaultSort, sort: controlledSort, onSortChange, values }: TableSortOptions<Row> = {}
): {
    rows: readonly Row[]
    sort: TableSortState | undefined
    headProps: (key: string) => { sort: TableSort; onSort: () => void }
} {
    const [ownSort, setOwnSort] = React.useState(defaultSort)
    const controlled = controlledSort !== undefined
    const sort = controlled ? controlledSort ?? undefined : ownSort
    const valueOf = (row: Row, key: string): unknown => {
        const read = values?.[key]
        return read ? read(row) : (row as Record<string, unknown>)[key]
    }
    const sign = sort?.direction === 'descending' ? -1 : 1
    const sorted =
        sort && !controlled
            ? [...rows].sort(
                  (first, second) => sign * compareValues(valueOf(first, sort.key), valueOf(second, sort.key))
              )
            : rows
    const nextSort = (key: string): TableSortState => {
        if (sort?.key === key) return { key, direction: sort.direction === 'ascending' ? 'descending' : 'ascending' }
        const numeric = rows.length > 0 && typeof valueOf(rows[0], key) === 'number'
        return { key, direction: numeric ? 'descending' : 'ascending' }
    }
    const headProps = (key: string): { sort: TableSort; onSort: () => void } => ({
        sort: sort?.key === key ? sort.direction : 'none',
        onSort: () => {
            const next = nextSort(key)
            if (!controlled) setOwnSort(next)
            onSortChange?.(next)
        },
    })
    return { rows: sorted, sort, headProps }
}

export type TableColumn<Row> = {
    key: (keyof Row & string) | (string & Record<never, never>)
    header: React.ReactNode
    align?: TableAlign
    sortable?: boolean
    rowHeader?: boolean
    cell?: (row: Row) => React.ReactNode
    footer?: React.ReactNode
    sortValue?: (row: Row) => unknown
    className?: string
}

export type TableProps<Row> = Omit<TableRootProps, 'children'> & {
    columns: readonly TableColumn<Row>[]
    rows: readonly Row[]
    rowKey?: keyof Row | ((row: Row) => React.Key)
    defaultSort?: TableSortState
    sort?: TableSortState | null
    onSortChange?: (sort: TableSortState) => void
    pageSize?: number
    caption?: React.ReactNode
    empty?: React.ReactNode
}

function DataTable<Row>({
    columns,
    rows,
    rowKey,
    defaultSort,
    sort,
    onSortChange,
    pageSize,
    caption,
    empty,
    ...props
}: TableProps<Row>): JSX.Element {
    const sorting = useTableSort(rows, {
        defaultSort,
        sort,
        onSortChange,
        values: Object.fromEntries(columns.map((column) => [column.key, column.sortValue])),
    })
    const keyOf = (row: Row, index: number): React.Key => {
        if (typeof rowKey === 'function') return rowKey(row)
        return rowKey === undefined ? index : String(row[rowKey])
    }
    const sortId = sorting.sort ? `${sorting.sort.key}:${sorting.sort.direction}` : ''
    const [paging, setPaging] = React.useState({ page: 1, sortId })
    const pageCount = pageSize ? Math.ceil(sorting.rows.length / pageSize) : 1
    if (paging.sortId !== sortId) setPaging({ page: 1, sortId })
    const page = paging.sortId === sortId ? Math.min(paging.page, Math.max(pageCount, 1)) : 1
    const visibleRows = pageSize ? sorting.rows.slice((page - 1) * pageSize, page * pageSize) : sorting.rows
    const table = (
        <Root {...props}>
            {caption && <Table.Caption>{caption}</Table.Caption>}
            <Header>
                <Table.Row>
                    {columns.map((column) => (
                        <Head
                            key={column.key}
                            align={column.align}
                            className={column.className}
                            {...(column.sortable ? sorting.headProps(column.key) : undefined)}
                        >
                            {column.header}
                        </Head>
                    ))}
                </Table.Row>
            </Header>
            <Table.Body>
                {visibleRows.map((row, index) => (
                    <Table.Row key={keyOf(row, index)}>
                        {columns.map((column) => {
                            const content = column.cell
                                ? column.cell(row)
                                : (row as Record<string, React.ReactNode>)[column.key]
                            return column.rowHeader ? (
                                <Head key={column.key} scope="row" align={column.align} className={column.className}>
                                    {content}
                                </Head>
                            ) : (
                                <Cell key={column.key} align={column.align} className={column.className}>
                                    {content}
                                </Cell>
                            )
                        })}
                    </Table.Row>
                ))}
                {rows.length === 0 && empty && (
                    <Table.Row>
                        <Cell colSpan={columns.length} align="center" className="text-secondary">
                            {empty}
                        </Cell>
                    </Table.Row>
                )}
            </Table.Body>
            {columns.some((column) => column.footer !== undefined) && (
                <Table.Footer>
                    <Table.Row>
                        {columns.map((column) => (
                            <Cell key={column.key} align={column.align} className={column.className}>
                                {column.footer}
                            </Cell>
                        ))}
                    </Table.Row>
                </Table.Footer>
            )}
        </Root>
    )
    if (!pageSize || pageCount <= 1) return table
    return (
        <div className="flex flex-col gap-2">
            {table}
            <Pagination
                size="sm"
                className="self-end"
                page={page}
                pageCount={pageCount}
                onPageChange={(next) => setPaging({ page: next, sortId })}
            />
        </div>
    )
}

export const Table = Object.assign(DataTable, {
    Root,
    Caption: withClassName('caption', 'caption-top px-3 py-2 text-start text-sm text-secondary'),
    Header,
    Body: withClassName('tbody', '[&>tr:not(:last-child)>*]:border-b'),
    Footer: withClassName('tfoot', '[&>tr:first-child>*]:!border-t font-medium'),
    Row: withClassName('tr', ''),
    Head,
    Cell,
})
