import React from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Card } from 'components/UI/Card'
import { useCurrentProduct } from 'components/Products/ProductRedesign/context'
import { PEN } from 'components/Products/Demos/Annotations'
import 'components/Scale/receipt.css'

const rule = 'border-t border-dashed border-[rgb(var(--text-primary)/0.4)]'
const allocation = new Intl.NumberFormat('en-US', { notation: 'compact', compactDisplay: 'long' })

const delay = 0.3

export default function FreeTierReceipt(): JSX.Element | null {
    const { freeLimit, unit } = useCurrentProduct() ?? {}
    const reduceMotion = useReducedMotion()
    if (!freeLimit || !unit) {
        return null
    }
    const item = `${allocation.format(freeLimit)} ${unit}s`
    const noteDelay = delay + 0.2
    const draw = (start: number, duration: number) =>
        ({
            initial: reduceMotion ? false : { pathLength: 0, opacity: 0 },
            animate: { pathLength: 1, opacity: 1 },
            transition: { duration, delay: start, opacity: { duration: 0, delay: start } },
        } as const)
    return (
        <div className="flex items-end gap-6">
            <div className="hidden flex-col items-center pb-36 text-primary @xl:flex" aria-hidden>
                <motion.span
                    initial={reduceMotion ? false : { opacity: 0 }}
                    animate={{ opacity: 0.75 }}
                    transition={{ duration: 0.6, delay: noteDelay }}
                    className="scale-receipt-scrawl -rotate-12 whitespace-pre pb-2 text-center text-3xl leading-none"
                    style={PEN}
                >
                    {'literally costs\nnothing!!'}
                </motion.span>
                <svg viewBox="0 0 60 24" className="ml-12 w-14 shrink-0 rotate-6" fill="none" stroke="currentColor">
                    <motion.path
                        {...draw(noteDelay, 0.35)}
                        d="M2 6 C 18 18, 38 18, 56 12"
                        strokeWidth={1.5}
                        strokeLinecap="round"
                    />
                    <motion.path
                        {...draw(noteDelay + 0.35, 0.12)}
                        d="M48 7 L 56 12 L 48 17"
                        strokeWidth={1.5}
                        strokeLinecap="round"
                    />
                </svg>
            </div>
            <motion.div
                initial={reduceMotion ? false : { y: '110%' }}
                animate={{ y: 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 28, delay }}
            >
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
            </motion.div>
        </div>
    )
}
