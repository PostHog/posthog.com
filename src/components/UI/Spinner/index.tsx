import React from 'react'
import { IconSpinner } from '@posthog/icons'
import { cn } from '../../../utils'
import { iconSizes } from '../styles'

export type SpinnerProps = Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> & {
    size?: 'sm' | 'md' | 'lg'
    label?: string
    showLabel?: boolean
}

export const Spinner = React.forwardRef<HTMLSpanElement, SpinnerProps>(function Spinner(
    { size = 'md', label = 'Loading', showLabel = false, className, ...props },
    ref
) {
    const icon = <IconSpinner aria-hidden className="size-full animate-spin motion-reduce:[animation-duration:2.5s]" />
    if (showLabel) {
        return (
            <span
                {...props}
                ref={ref}
                role="status"
                className={cn('inline-flex items-center gap-2 text-sm text-secondary', className)}
            >
                <span className={cn('inline-flex shrink-0', iconSizes[size])}>{icon}</span>
                {label}
            </span>
        )
    }
    return (
        <span {...props} ref={ref} role="status" className={cn('inline-flex shrink-0', iconSizes[size], className)}>
            {icon}
            <span className="sr-only">{label}</span>
        </span>
    )
})
