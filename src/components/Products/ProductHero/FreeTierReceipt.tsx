import React from 'react'
import { Card } from 'components/UI/Card'
import { useCurrentProduct } from 'components/Products/ProductRedesign/context'
import 'components/Scale/receipt.css'

const rule = 'border-t border-dashed border-[rgb(var(--text-primary)/0.4)]'
const allocation = new Intl.NumberFormat('en-US', { notation: 'compact', compactDisplay: 'long' })

export default function FreeTierReceipt(): JSX.Element | null {
    const { freeLimit, unit } = useCurrentProduct() ?? {}
    if (!freeLimit || !unit) {
        return null
    }
    const item = `${allocation.format(freeLimit)} ${unit}s`
    return (
        <div className="flex items-end gap-6">
            <div className="hidden flex-col items-center pb-36 text-primary @xl:flex" aria-hidden>
                <span className="scale-receipt-scrawl -rotate-12 whitespace-pre pb-2 text-center text-3xl leading-none">
                    {'literally costs\nnothing!!'}
                </span>
                <svg viewBox="0 0 60 24" className="ml-12 w-14 shrink-0 rotate-6" fill="none" stroke="currentColor">
                    <path d="M2 6 C 18 18, 38 18, 56 12" strokeWidth={1.5} strokeLinecap="round" />
                    <path d="M48 7 L 56 12 L 48 17" strokeWidth={1.5} strokeLinecap="round" />
                </svg>
            </div>
            <div className="scale-receipt w-72 rotate-3">
                <Card.Root
                    appearance="solid"
                    className="scale-receipt-paper gap-3 px-6 font-code text-sm dark:bg-white dark:[background-image:none]"
                >
                    <div className="text-center font-bold uppercase">Your monthly bill</div>
                    <div className={rule} />
                    <div>
                        <div className="flex items-baseline justify-between gap-2">
                            <span className="font-bold">{item}</span>
                            <span className="font-bold">FREE</span>
                        </div>
                        <div className="text-13 text-secondary">Every month</div>
                    </div>
                    <div className={rule} />
                    <div className="flex items-baseline justify-between gap-2">
                        <span>TOTAL</span>
                        <span className="font-bold">NOTHING</span>
                    </div>
                    <div className={rule} />
                    <div className="text-13 text-secondary">*97% of users pay us nothing</div>
                    <div className="h-14" />
                </Card.Root>
            </div>
        </div>
    )
}
