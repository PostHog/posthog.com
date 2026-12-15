import React from 'react'
import { Block, Card } from './WebDemo'

const TAB_WIDTHS = ['w-16', 'w-20', 'w-12', 'w-24', 'w-14']

export function ProductAnalyticsWebDemo(): JSX.Element {
    return (
        <>
            <div className="flex gap-5 border-b border-primary">
                <span className="border-b-2 border-red pb-2">
                    <Block className="h-2.5 w-12" />
                </span>
                {TAB_WIDTHS.map((width, index) => (
                    <Block key={index} className={`mb-2.5 h-2.5 ${width}`} />
                ))}
            </div>
            <div className="grid min-h-0 flex-1 grid-cols-[2fr_3fr] gap-3">
                <div className="flex flex-col gap-2">
                    <Card className="flex flex-col gap-2.5">
                        <Block className="h-2.5 w-14" />
                        <span className="flex gap-2">
                            <Block className="size-5 rounded-full bg-blue" />
                            <Block className="h-5 w-24" />
                            <Block className="h-5 w-16" />
                        </span>
                        <Block className="h-2.5 w-12" />
                    </Card>
                    <Card>
                        <Block className="h-2.5 w-12" />
                    </Card>
                    <Card>
                        <Block className="h-2.5 w-16" />
                    </Card>
                    <Card>
                        <Block className="h-2.5 w-24" />
                    </Card>
                </div>
                <Card className="flex min-h-0 flex-col gap-3">
                    <span className="flex gap-2">
                        <Block className="h-5 w-20" />
                        <Block className="h-5 w-12" />
                        <Block className="h-5 w-28" />
                        <Block className="ml-auto h-5 w-20" />
                    </span>
                    <Block className="min-h-0 flex-1" />
                </Card>
            </div>
        </>
    )
}
