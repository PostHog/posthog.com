import React, { useState } from 'react'
import { Choicebox } from 'components/UI/Choicebox'

const productOptions = [
    { value: 'analytics', label: 'Product analytics', description: 'Understand how people use your product.' },
    { value: 'replay', label: 'Session replay', description: 'Watch user sessions.' },
    { value: 'flags', label: 'Feature flags', description: 'Control access to new features.' },
    { value: 'experiments', label: 'Experiments', description: 'Test changes on real users.' },
]

export default function Products(): JSX.Element {
    const [products, setProducts] = useState(['analytics'])
    const selected = productOptions.filter((option) => products.includes(option.value))
    return (
        <div className="w-full">
            <Choicebox
                multiple
                aria-label="Products"
                value={products}
                onValueChange={setProducts}
                options={productOptions}
            />
            <p className="mb-0 mt-3 text-sm text-secondary">
                Selected: {selected.map((option) => option.label).join(', ') || 'None'}
            </p>
        </div>
    )
}
