import React from 'react'
import { Tooltip } from 'components/UI/Tooltip'

const usage = [
    { name: 'Events', short: '1.2M', exact: '1,204,318 events this month' },
    { name: 'Recordings', short: '48K', exact: '48,112 recordings this month' },
    { name: 'Flag requests', short: '9.6M', exact: '9,611,540 requests this month' },
]

export default function TooltipShortValues(): JSX.Element {
    return (
        <Tooltip.Provider>
            <dl className="m-0 flex gap-8">
                {usage.map(({ name, short, exact }) => (
                    <div key={name} className="flex flex-col gap-1">
                        <dt className="text-13 text-secondary">{name}</dt>
                        <dd className="m-0">
                            <Tooltip content={exact}>
                                <span
                                    tabIndex={0}
                                    className="cursor-default text-15 font-semibold text-primary underline decoration-dotted underline-offset-4"
                                >
                                    {short}
                                </span>
                            </Tooltip>
                        </dd>
                    </div>
                ))}
            </dl>
        </Tooltip.Provider>
    )
}
