import React from 'react'
import { Breadcrumbs } from 'components/UI/Breadcrumbs'

export default function Basic(): JSX.Element {
    return <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Docs', to: '/docs' }, 'Product analytics']} />
}
