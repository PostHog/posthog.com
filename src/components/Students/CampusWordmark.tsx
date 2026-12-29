import React from 'react'
import { motion } from 'framer-motion'
import { cn } from '../../utils'

// Soft white glow for white type, shared with the photo stack captions.
export const GLOW = '[text-shadow:0_0_8px_rgba(255,255,255,0.35),0_0_20px_rgba(255,255,255,0.15)]'

// "PostHog on Campus" lockup: a faint "PostHog" in the page's heading style, inline with the
// "On campus" banner, a slanted block in brand tangerine with white type and a soft white glow.
// One soft shadow behind the banner drifts slowly.
export default function CampusWordmark({ className }: { className?: string }): JSX.Element {
    return (
        <p
            className={cn(
                'm-0 flex select-none flex-wrap items-center gap-x-3 gap-y-2 pb-2 @xl/reader-content:gap-x-4',
                className
            )}
        >
            <span className="sr-only">PostHog on Campus</span>
            <span aria-hidden className="text-2xl font-semibold text-primary opacity-50 @xl/reader-content:text-[28px]">
                PostHog
            </span>
            <motion.span
                aria-hidden
                className="relative isolate ml-1 inline-block"
                initial={{ x: -12, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 24, delay: 0.15 }}
            >
                <motion.span
                    className="absolute inset-0 -z-10 -skew-x-12 bg-brand-tangerine/25"
                    animate={{ x: [5, 8, 5], y: [5, 8, 5] }}
                    transition={{ duration: 3.2, ease: 'easeInOut', repeat: Infinity }}
                />
                <span className="inline-block -skew-x-12 bg-brand-tangerine px-3.5 pb-1 pt-2">
                    <span
                        className={cn(
                            'inline-block skew-x-12 font-squeak text-3xl uppercase leading-none tracking-wide text-white @xl/reader-content:text-4xl',
                            GLOW
                        )}
                    >
                        On campus
                    </span>
                </span>
            </motion.span>
        </p>
    )
}
