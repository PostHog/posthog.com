import React, { useRef } from 'react'
import { PreviewCard as BasePreviewCard } from '@base-ui/react/preview-card'
import { contentPopup, focusRing, popupArrow, positionerLayer } from '../styles'
import { linkTargetProps, mergeClassName, positionerPropNames, splitProps, withClassName } from '../utils'
import type { LinkTarget, PositionerPropName } from '../utils'

const previewCardTrigger = `font-semibold text-red hover:underline data-[popup-open]:underline dark:text-yellow ${focusRing}`

const previewCardPopup = `${contentPopup} data-[ending-style]:duration-0`

export type PreviewCardPopupProps = BasePreviewCard.Popup.Props &
    Pick<BasePreviewCard.Positioner.Props, PositionerPropName> & {
        container?: BasePreviewCard.Portal.Props['container']
    }

const Popup = React.forwardRef<HTMLDivElement, PreviewCardPopupProps>(function PreviewCardPopup(
    { className, container, ...props },
    ref
) {
    const [positionerProps, popupProps] = splitProps(props, positionerPropNames)

    return (
        <BasePreviewCard.Portal container={container}>
            <BasePreviewCard.Positioner sideOffset={8} {...positionerProps} className={positionerLayer}>
                <BasePreviewCard.Popup
                    ref={ref}
                    data-scheme="primary"
                    className={mergeClassName(previewCardPopup, className)}
                    {...popupProps}
                />
            </BasePreviewCard.Positioner>
        </BasePreviewCard.Portal>
    )
})

export type PreviewCardTriggerProps = BasePreviewCard.Trigger.Props &
    LinkTarget & {
        appearance?: 'link' | 'none'
    }

const ignoreFocusFromPortals: BasePreviewCard.Trigger.Props['onFocus'] = (event) => {
    if (!event.currentTarget.contains(event.target)) event.preventBaseUIHandler()
}

const Trigger = React.forwardRef<HTMLAnchorElement, PreviewCardTriggerProps>(function PreviewCardTrigger(
    { appearance = 'link', delay = 0, closeDelay = 0, className, to, newWindow, ...props },
    ref
) {
    return (
        <BasePreviewCard.Trigger
            ref={ref}
            delay={delay}
            closeDelay={closeDelay}
            className={appearance === 'link' ? mergeClassName(previewCardTrigger, className) : className}
            {...linkTargetProps(to, newWindow)}
            onFocus={ignoreFocusFromPortals}
            {...props}
        />
    )
})

const Arrow = withClassName(BasePreviewCard.Arrow, popupArrow)

export type PreviewCardProps = Omit<PreviewCardTriggerProps, 'content'> &
    Pick<PreviewCardPopupProps, 'side' | 'align'> & {
        content: React.ReactNode
        popupClassName?: string
    }

function ContentPreviewCard({ content, popupClassName, side, align, ...triggerProps }: PreviewCardProps): JSX.Element {
    const actionsRef = useRef<BasePreviewCard.Root.Actions>(null)

    return (
        <BasePreviewCard.Root actionsRef={actionsRef}>
            <Trigger onContextMenu={() => actionsRef.current?.close()} {...triggerProps} />
            <Popup className={popupClassName} side={side} align={align}>
                <Arrow />
                {content}
            </Popup>
        </BasePreviewCard.Root>
    )
}

export const PreviewCard = Object.assign(ContentPreviewCard, {
    Root: BasePreviewCard.Root,
    Trigger,
    Popup,
    Arrow,
    Backdrop: BasePreviewCard.Backdrop,
    Viewport: BasePreviewCard.Viewport,
    createHandle: BasePreviewCard.createHandle,
    Handle: BasePreviewCard.Handle,
})
