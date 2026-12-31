import React from 'react'
import { Meter } from 'components/UI/Meter'
import { Progress } from 'components/UI/Progress'

const SETUP_STEPS = 8
const SEAT_LIMIT = 20

export default function FormatValue(): JSX.Element {
    return (
        <div className="flex max-w-sm flex-col gap-6">
            <Progress
                label="Project setup"
                value={3}
                max={SETUP_STEPS}
                formatValue={(_formattedValue, value) => `${value ?? 0} of ${SETUP_STEPS} steps`}
            />
            <Meter
                label="Seats used"
                value={14}
                max={SEAT_LIMIT}
                formatValue={(_formattedValue, value) => `${value} of ${SEAT_LIMIT} seats`}
            />
        </div>
    )
}
