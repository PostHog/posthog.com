import React from 'react'
import { cn } from '../../../utils'
import { Section } from '../Section'
import { wrapText } from '../truncation'
import { withClassName } from '../utils'

export type EmptyStateRootProps = React.HTMLAttributes<HTMLDivElement> & {
    size?: 'sm' | 'md'
    outlined?: boolean
}

const Root = React.forwardRef<HTMLDivElement, EmptyStateRootProps>(function EmptyStateRoot(
    { size = 'md', outlined = false, className, ...props },
    ref
) {
    const Component = outlined ? Section.Root : 'div'
    return (
        <Component
            ref={ref}
            data-size={size}
            className={cn(
                'group/empty flex flex-col items-center text-center text-primary',
                size === 'sm' ? 'gap-2 p-4' : 'gap-3 p-8',
                className
            )}
            {...props}
        />
    )
})

const Icon = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(function EmptyStateIcon(
    { className, ...props },
    ref
) {
    return (
        <div
            ref={ref}
            aria-hidden="true"
            className={cn(
                'flex size-12 items-center justify-center rounded-full bg-[rgb(var(--text-primary)/0.07)] text-secondary group-data-[size=sm]/empty:size-9 [&_svg]:size-6 group-data-[size=sm]/empty:[&_svg]:size-5',
                className
            )}
            {...props}
        />
    )
})

const Title = withClassName(
    'h3',
    cn('m-0 max-w-prose text-lg font-semibold group-data-[size=sm]/empty:text-base', wrapText)
)

const Description = withClassName('p', cn('m-0 max-w-[48ch] text-sm text-secondary', wrapText))

const Actions = withClassName('div', 'mt-1 flex flex-wrap items-center justify-center gap-2')

export type EmptyStateProps = Omit<EmptyStateRootProps, 'title'> & {
    icon?: React.ReactNode
    title?: React.ReactNode
    description?: React.ReactNode
}

const TitledEmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(function EmptyState(
    { icon, title, description, children, ...props },
    ref
) {
    return (
        <Root ref={ref} {...props}>
            {icon && <Icon>{icon}</Icon>}
            {title && <Title>{title}</Title>}
            {description && <Description>{description}</Description>}
            {children && <Actions>{children}</Actions>}
        </Root>
    )
})

export const EmptyState = Object.assign(TitledEmptyState, { Root, Icon, Title, Description, Actions })
