import React from 'react'
import { Button as BaseButton } from '@base-ui/react/button'
import { cn } from '../../../utils'
import { focusRing, grainSurface, iconSizes, liquidGlassSurface } from '../styles'
import { linkTargetProps, mergeClassName } from '../utils'
import type { LinkTarget } from '../utils'
import { Tooltip } from '../Tooltip'
import { Spinner } from '../Spinner'

export type FloatingButtonSize = 'sm' | 'md' | 'lg'

type FloatingShared = LinkTarget & {
    size?: FloatingButtonSize
    loading?: boolean
    tooltip?: React.ReactNode
}

export type FloatingButtonProps = BaseButton.Props &
    FloatingShared & {
        icon?: React.ReactNode
        iconPosition?: 'start' | 'end'
        iconEnd?: React.ReactNode
    }

const FloatingRoot = React.forwardRef<HTMLElement, BaseButton.Props & LinkTarget & { loading?: boolean }>(
    function FloatingRoot({ to, newWindow, loading, ...props }, ref) {
        const disabled = loading || props.disabled
        if (to === undefined || disabled) {
            return (
                <BaseButton
                    ref={ref}
                    {...props}
                    disabled={disabled}
                    focusableWhenDisabled={loading || props.focusableWhenDisabled}
                    aria-busy={loading || props['aria-busy']}
                />
            )
        }
        const link = linkTargetProps(to, newWindow).render ?? (
            <a
                href={to}
                target={newWindow ? '_blank' : undefined}
                rel={newWindow ? 'noopener noreferrer' : undefined}
            />
        )
        return React.cloneElement(link, { ...props, ref })
    }
)

function withTooltip(tooltip: React.ReactNode, name: string | undefined, button: JSX.Element): JSX.Element {
    return tooltip ? <Tooltip content={tooltip === true ? name : tooltip}>{button}</Tooltip> : button
}

export type FloatingButtonGroupProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'className'> & {
    size?: FloatingButtonSize
    className?: string
    children?: React.ReactNode
}

const GroupSizeContext = React.createContext<FloatingButtonSize | null>(null)

const pressable = `relative inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full border-0 font-semibold transition-[transform,background-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] [&:not([data-disabled]):active]:scale-[0.96] data-[disabled]:cursor-not-allowed [&[data-disabled]:not([aria-busy=true])]:opacity-50 [&[data-disabled][aria-busy=true]]:cursor-progress motion-reduce:transition-none ${focusRing}`

const standalone = `${grainSurface} ${liquidGlassSurface} hover:bg-white/60 data-[pressed]:bg-white/70 data-[popup-open]:bg-white/70 dark:hover:bg-black/40 dark:data-[pressed]:bg-black/50 dark:data-[popup-open]:bg-black/50`

const inGroup =
    'bg-transparent text-black hover:bg-white/40 data-[pressed]:bg-white/60 data-[popup-open]:bg-white/60 dark:text-white dark:hover:bg-white/10 dark:data-[pressed]:bg-white/15 dark:data-[popup-open]:bg-white/15'

const labelSizes: Record<FloatingButtonSize, string> = {
    sm: 'h-8 gap-1.5 px-3 text-xs',
    md: 'h-10 gap-2 px-4 text-sm',
    lg: 'h-12 gap-2 px-5 text-15',
}

const groupedLabelSizes: Record<FloatingButtonSize, string> = {
    sm: 'h-6 gap-1.5 px-2.5 text-xs',
    md: 'h-8 gap-2 px-3 text-sm',
    lg: 'h-10 gap-2 px-4 text-15',
}

const squareSizes: Record<FloatingButtonSize, string> = { sm: 'size-8', md: 'size-10', lg: 'size-12' }

const groupedSquareSizes: Record<FloatingButtonSize, string> = { sm: 'size-6', md: 'size-8', lg: 'size-10' }

function useFloatingSize(ownSize: FloatingButtonSize): { size: FloatingButtonSize; grouped: boolean } {
    const groupSize = React.useContext(GroupSizeContext)
    return { size: groupSize ?? ownSize, grouped: groupSize !== null }
}

function Content({
    size,
    icon,
    iconPosition = 'start',
    iconEnd,
    loading,
    children,
}: {
    size: FloatingButtonSize
    icon?: React.ReactNode
    iconPosition?: 'start' | 'end'
    iconEnd?: React.ReactNode
    loading?: boolean
    children?: React.ReactNode
}): JSX.Element {
    const slot = (content: React.ReactNode): React.ReactNode =>
        content ? (
            <span
                aria-hidden
                className={cn('flex shrink-0 items-center justify-center [&>svg]:size-full', iconSizes[size])}
            >
                {content}
            </span>
        ) : null
    const iconSlot = slot(icon)
    return (
        <>
            <span className={cn('flex items-center justify-center [gap:inherit]', loading && 'opacity-0')}>
                {iconPosition === 'start' && iconSlot}
                {children}
                {iconPosition === 'end' && iconSlot}
                {slot(iconEnd)}
            </span>
            {loading && (
                <span className="absolute inset-0 flex items-center justify-center">
                    <Spinner size={size} />
                </span>
            )}
        </>
    )
}

export const FloatingButton = React.forwardRef<HTMLElement, FloatingButtonProps>(function FloatingButton(
    {
        size: ownSize = 'md',
        icon,
        iconPosition,
        iconEnd,
        loading,
        tooltip,
        to,
        newWindow,
        className,
        children,
        ...props
    },
    ref
) {
    const { size, grouped } = useFloatingSize(ownSize)
    const iconOnly = Boolean(icon) && !iconEnd && React.Children.toArray(children).length === 0
    const sizes = iconOnly
        ? (grouped ? groupedSquareSizes : squareSizes)[size]
        : (grouped ? groupedLabelSizes : labelSizes)[size]
    return withTooltip(
        tooltip,
        props['aria-label'],
        <FloatingRoot
            to={to}
            newWindow={newWindow}
            loading={loading}
            ref={ref}
            className={mergeClassName(cn(pressable, grouped ? inGroup : standalone, sizes), className)}
            {...props}
        >
            <Content size={size} icon={icon} iconPosition={iconPosition} iconEnd={iconEnd} loading={loading}>
                {children}
            </Content>
        </FloatingRoot>
    )
})

export const FloatingButtonGroup = React.forwardRef<HTMLDivElement, FloatingButtonGroupProps>(
    function FloatingButtonGroup({ size = 'md', className, children, ...props }, ref) {
        return (
            <GroupSizeContext.Provider value={size}>
                <div
                    ref={ref}
                    role="group"
                    className={cn(
                        'inline-flex items-center gap-0.5 rounded-full p-1',
                        grainSurface,
                        liquidGlassSurface,
                        className
                    )}
                    {...props}
                >
                    {children}
                </div>
            </GroupSizeContext.Provider>
        )
    }
)
