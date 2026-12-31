import React from 'react'
import { Choicebox } from 'components/UI/Choicebox'

export default function Disabled(): JSX.Element {
    return (
        <Choicebox
            aria-label="Availability"
            defaultValue="available"
            options={[
                { value: 'available', label: 'Available plan', description: 'Select this plan.' },
                {
                    value: 'unavailable',
                    label: 'Unavailable plan',
                    description: 'This plan does not accept new accounts.',
                    disabled: true,
                },
            ]}
        />
    )
}
