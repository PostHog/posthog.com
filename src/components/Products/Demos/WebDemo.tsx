import React from 'react'
import { Logo } from '@posthog/brand/logo'
import { useCurrentProduct } from 'components/Products/ProductRedesign/context'

const LIST_LENGTH = 14
const CURRENT_POSITION = 5
const BAR_WIDTHS = ['w-16', 'w-20', 'w-12', 'w-24', 'w-14', 'w-20', 'w-10']

export const Block = ({ className = '' }: { className?: string }): JSX.Element => (
    <span className={`block rounded bg-accent ${className}`} />
)

export const Card = ({ className = '', children }: { className?: string; children?: React.ReactNode }): JSX.Element => (
    <div className={`rounded border border-primary p-2 ${className}`}>{children}</div>
)

export default function WebDemo(): JSX.Element {
    const current = useCurrentProduct()
    const CurrentIcon = current?.Icon

    return (
        <div
            data-scheme="primary"
            className="flex h-full flex-col overflow-hidden bg-primary text-left text-[13px] text-primary"
        >
            <div className="flex min-h-0 flex-1">
                <div
                    data-scheme="tertiary"
                    className="flex w-52 shrink-0 flex-col gap-1 border-r border-primary bg-primary p-4"
                >
                    <span className="mb-2 px-1.5 py-1">
                        <Logo className="h-5 w-auto" width="auto" />
                    </span>
                    {Array.from({ length: LIST_LENGTH }, (_, index) =>
                        index === CURRENT_POSITION && CurrentIcon ? (
                            <span
                                key={index}
                                className="flex items-center gap-2 rounded bg-accent px-1.5 py-1 font-semibold"
                            >
                                <CurrentIcon className={`size-4 shrink-0 text-${current.color}`} />
                                <span className="truncate">{current.name}</span>
                            </span>
                        ) : (
                            <span key={index} className="flex items-center gap-2 px-1.5 py-1.5">
                                <Block className="size-3.5 shrink-0 rounded-sm" />
                                <Block className={`h-2.5 ${BAR_WIDTHS[index % BAR_WIDTHS.length]}`} />
                            </span>
                        )
                    )}
                </div>
                <main className="flex min-w-0 flex-1 flex-col">
                    <div className="flex min-h-0 flex-1 flex-col gap-3 p-5">{current?.webDemo}</div>
                </main>
            </div>
        </div>
    )
}
