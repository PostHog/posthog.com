import React from 'react'
import { CheckboxGroup } from 'components/UI/Checkbox'

const products = [
    { value: 'analytics', label: 'Product analytics' },
    { value: 'replay', label: 'Session replay' },
    { value: 'flags', label: 'Feature flags' },
]

export default function ProductCheckboxGroup(): JSX.Element {
    return (
        <CheckboxGroup
            label="Products"
            description="You can change this later."
            options={products}
            defaultValue={['replay']}
        />
    )
}
