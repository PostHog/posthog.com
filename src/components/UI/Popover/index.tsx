import React from 'react'
import { Popover as BasePopover } from '@base-ui/react/popover'
import { contentPopup, popupArrow, positionerLayer } from '../styles'
import { asButton } from '../Button'
import { mergeClassName, positionerPropNames, splitProps, withClassName } from '../utils'
import type { PositionerPropName } from '../utils'

const popoverPopup = contentPopup

export type PopoverPopupProps = BasePopover.Popup.Props &
    Pick<BasePopover.Positioner.Props, PositionerPropName> & {
        container?: BasePopover.Portal.Props['container']
    }

const Popup = React.forwardRef<HTMLDivElement, PopoverPopupProps>(function PopoverPopup(
    { className, container, ...props },
    ref
) {
    const [positionerProps, popupProps] = splitProps(props, positionerPropNames)

    return (
        <BasePopover.Portal container={container}>
            <BasePopover.Positioner sideOffset={8} {...positionerProps} className={positionerLayer}>
                <BasePopover.Popup
                    ref={ref}
                    data-scheme="primary"
                    className={mergeClassName(popoverPopup, className)}
                    {...popupProps}
                />
            </BasePopover.Positioner>
        </BasePopover.Portal>
    )
})

const Arrow = withClassName(BasePopover.Arrow, popupArrow)

const Title = withClassName(BasePopover.Title, 'm-0 text-15 font-bold leading-snug text-primary')

const Description = withClassName(BasePopover.Description, 'm-0 text-sm text-secondary')

const Trigger = asButton<BasePopover.Trigger.Props>(BasePopover.Trigger, 'PopoverTrigger')

export type PopoverProps = Pick<BasePopover.Root.Props, 'open' | 'defaultOpen' | 'onOpenChange' | 'modal'> &
    Pick<BasePopover.Trigger.Props, 'openOnHover' | 'delay' | 'closeDelay'> &
    Omit<PopoverPopupProps, 'title'> & {
        trigger: React.ReactElement
        description?: React.ReactNode
        arrow?: boolean
    } & ({ title: React.ReactNode } | { title?: undefined; 'aria-label': string })

function TitledPopover({
    trigger,
    title,
    description,
    arrow = true,
    open,
    defaultOpen,
    onOpenChange,
    modal,
    openOnHover,
    delay,
    closeDelay,
    children,
    ...popupProps
}: PopoverProps): JSX.Element {
    return (
        <BasePopover.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange} modal={modal}>
            <BasePopover.Trigger render={trigger} openOnHover={openOnHover} delay={delay} closeDelay={closeDelay} />
            <Popup {...popupProps}>
                {arrow && <Arrow />}
                {title && <Title>{title}</Title>}
                {description && <Description>{description}</Description>}
                {children}
            </Popup>
        </BasePopover.Root>
    )
}

export const Popover = Object.assign(TitledPopover, {
    Root: BasePopover.Root,
    Trigger,
    Popup,
    Arrow,
    Title,
    Description,
    Close: asButton<BasePopover.Close.Props>(BasePopover.Close, 'PopoverClose'),
})
