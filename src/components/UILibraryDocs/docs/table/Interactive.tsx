import React from 'react'
import Link from 'components/Link'
import { Table } from 'components/UI/Table'

const products = [
    { name: 'Product analytics', job: 'Funnels, trends, and retention', docs: '/docs/product-analytics' },
    { name: 'Session replay', job: 'Watch real user sessions', docs: '/docs/session-replay' },
    { name: 'Feature flags', job: 'Roll out changes safely', docs: '/docs/feature-flags' },
    { name: 'Surveys', job: 'Ask users questions in your app', docs: '/docs/surveys' },
]

export default function Interactive(): JSX.Element {
    return (
        <Table
            interactive
            striped
            rows={products}
            rowKey="name"
            columns={[
                { key: 'name', header: 'Product', rowHeader: true },
                { key: 'job', header: 'Use it for', className: 'text-secondary' },
                {
                    key: 'docs',
                    header: <span className="sr-only">Docs</span>,
                    align: 'end',
                    className: 'whitespace-nowrap',
                    cell: (product) => (
                        <Link to={product.docs} className="font-medium text-red dark:text-yellow">
                            Read docs
                        </Link>
                    ),
                },
            ]}
        />
    )
}
