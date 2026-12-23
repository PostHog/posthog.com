import React from 'react'
import { Table } from 'components/UI/Table'

const invoiceLines = [
    { product: 'Product analytics', lastMonth: 212, thisMonth: 248 },
    { product: 'Session replay', lastMonth: 96, thisMonth: 81 },
    { product: 'Feature flags', lastMonth: 40, thisMonth: 52 },
]

const dollars = (amount: number) => `$${amount.toLocaleString('en-US')}`

const total = (key: 'lastMonth' | 'thisMonth') => dollars(invoiceLines.reduce((sum, line) => sum + line[key], 0))

export default function Footer(): JSX.Element {
    return (
        <Table
            caption="Spend by product"
            rows={invoiceLines}
            rowKey="product"
            columns={[
                { key: 'product', header: 'Product', rowHeader: true, footer: 'Total' },
                {
                    key: 'lastMonth',
                    header: 'Last month',
                    align: 'end',
                    cell: (line) => dollars(line.lastMonth),
                    footer: total('lastMonth'),
                },
                {
                    key: 'thisMonth',
                    header: 'This month',
                    align: 'end',
                    cell: (line) => dollars(line.thisMonth),
                    footer: total('thisMonth'),
                },
            ]}
        />
    )
}
