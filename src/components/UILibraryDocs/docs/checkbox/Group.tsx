import React, { useState } from 'react'
import { Checkbox, CheckboxGroup } from 'components/UI/Checkbox'

const productOptions = [
    { value: 'analytics', label: 'Product analytics' },
    { value: 'replay', label: 'Session replay' },
    { value: 'flags', label: 'Feature flags' },
]

export default function SelectAllCheckboxGroup(): JSX.Element {
    const [selected, setSelected] = useState(['replay'])

    return (
        <CheckboxGroup
            aria-label="Products"
            value={selected}
            onValueChange={setSelected}
            allValues={productOptions.map(({ value }) => value)}
        >
            <Checkbox parent label={<span className="font-semibold">All products</span>} />
            <div className="flex flex-col gap-2 pl-7">
                {productOptions.map(({ value, label }) => (
                    <Checkbox key={value} value={value} label={label} />
                ))}
            </div>
        </CheckboxGroup>
    )
}
