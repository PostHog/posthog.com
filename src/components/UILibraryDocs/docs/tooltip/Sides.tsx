import React from 'react'
import { Button } from 'components/UI/Button'
import { Tooltip } from 'components/UI/Tooltip'

export default function TooltipSides(): JSX.Element {
    return (
        <Tooltip.Provider>
            <div className="flex flex-wrap justify-center gap-2 py-8">
                {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
                    <Tooltip key={side} content={`Tooltip on the ${side}`} side={side}>
                        <Button>{side}</Button>
                    </Tooltip>
                ))}
            </div>
        </Tooltip.Provider>
    )
}
