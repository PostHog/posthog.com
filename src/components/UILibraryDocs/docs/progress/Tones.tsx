import React from 'react'
import { Progress } from 'components/UI/Progress'
import type { ColorName } from 'components/UI/colors'
import { DemoRow, DemoRows } from 'components/UILibraryDocs/DemoLayout'

const colors: ColorName[] = ['yellow', 'blue', 'green', 'gray']

export default function Colors(): JSX.Element {
    return (
        <DemoRows>
            {colors.map((color) => (
                <DemoRow key={color} label={color}>
                    <div className="grid w-full gap-4 @lg:grid-cols-2">
                        <Progress value={60} color={color} aria-label={`${color} progress`} />
                        <Progress color={color} aria-label={`${color} loading`} />
                    </div>
                </DemoRow>
            ))}
        </DemoRows>
    )
}
