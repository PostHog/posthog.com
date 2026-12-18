import React from 'react'
import { NumberField } from 'components/UI/NumberField'

export default function NumberFieldSuffix(): JSX.Element {
    return (
        <NumberField
            label="Rollout"
            description="The percent of users that get the feature flag."
            suffix="%"
            min={0}
            max={100}
            defaultValue={25}
        />
    )
}
