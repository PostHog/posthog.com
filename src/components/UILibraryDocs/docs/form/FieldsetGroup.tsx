import React from 'react'
import { Fieldset } from 'components/UI/Fieldset'
import { Input } from 'components/UI/Input'

const addressFields = [
    { name: 'street', label: 'Street', placeholder: '2261 Market Street' },
    { name: 'city', label: 'City', placeholder: 'San Francisco' },
    { name: 'postalCode', label: 'Postal code', placeholder: '94114' },
    { name: 'country', label: 'Country', placeholder: 'United States' },
]

export default function FieldsetGroup(): JSX.Element {
    return (
        <Fieldset legend="Billing address" className="max-w-xl">
            <div className="grid gap-3 @md:grid-cols-2">
                {addressFields.map(({ name, label, placeholder }) => (
                    <Input key={name} name={name} label={label} placeholder={placeholder} />
                ))}
            </div>
        </Fieldset>
    )
}
