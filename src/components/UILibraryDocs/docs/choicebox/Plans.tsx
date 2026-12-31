import React, { useState } from 'react'
import { Choicebox } from 'components/UI/Choicebox'

const plans = [
    { value: 'starter', title: 'Starter', price: '$0 per month' },
    { value: 'team', title: 'Team', price: '$20 per month' },
    { value: 'business', title: 'Business', price: '$50 per month' },
    { value: 'enterprise', title: 'Enterprise', price: 'Custom pricing' },
]

export default function Plans(): JSX.Element {
    const [plan, setPlan] = useState('starter')
    const selected = plans.find((item) => item.value === plan)
    return (
        <div className="w-full">
            <Choicebox
                aria-label="Plans"
                value={plan}
                onValueChange={setPlan}
                options={plans.map((item) => ({ value: item.value, label: item.title, description: item.price }))}
            />
            <p className="mb-0 mt-3 text-sm text-secondary">Selected: {selected?.title}</p>
        </div>
    )
}
