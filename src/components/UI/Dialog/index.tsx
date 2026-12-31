import React from 'react'
import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import { IconX } from '@posthog/icons'
import { cn } from '../../../utils'
import { asButton, Button } from '../Button'
import { Form } from '../Form'
import type { FormProps, FormSubmit } from '../Form'
import { ScrollArea } from '../ScrollArea'
import {
    dialogBackdrop,
    dialogDescription,
    dialogPopup,
    dialogTitle,
    dialogViewport,
    surfacePaddings,
    surfaceDivider,
} from '../styles'
import { mergeClassName, withClassName } from '../utils'

const ModalContext = React.createContext<BaseDialog.Root.Props['modal']>(true)

const ActionsContext = React.createContext<React.RefObject<BaseDialog.Root.Actions | null> | null>(null)

function Root<Payload>({ modal = true, actionsRef, ...props }: BaseDialog.Root.Props<Payload>): JSX.Element {
    const ownActions = React.useRef<BaseDialog.Root.Actions>(null)
    const actions = actionsRef ?? ownActions
    return (
        <ModalContext.Provider value={modal}>
            <ActionsContext.Provider value={actions}>
                <BaseDialog.Root<Payload> modal={modal} actionsRef={actions} {...props} />
            </ActionsContext.Provider>
        </ModalContext.Provider>
    )
}

const Trigger = asButton<BaseDialog.Trigger.Props>(BaseDialog.Trigger, 'DialogTrigger')

const Close = asButton<BaseDialog.Close.Props>(BaseDialog.Close, 'DialogClose')

const DialogForm = React.forwardRef<HTMLFormElement, FormProps>(function DialogForm(
    { className, onFormSubmit, ...props },
    ref
) {
    const actions = React.useContext(ActionsContext)
    const submitThenClose = async (...submission: Parameters<FormSubmit>): Promise<void> => {
        await onFormSubmit?.(...submission)
        actions?.current?.close()
    }
    return (
        <Form
            ref={ref}
            className={mergeClassName('contents', className)}
            onFormSubmit={onFormSubmit && submitThenClose}
            {...props}
        />
    )
})

export type DialogPopupProps = BaseDialog.Popup.Props & {
    container?: BaseDialog.Portal.Props['container']
}

const Popup = React.forwardRef<HTMLDivElement, DialogPopupProps>(function DialogPopup(
    { className, container, children, ...props },
    ref
) {
    const blocksPage = React.useContext(ModalContext) === true
    return (
        <BaseDialog.Portal container={container}>
            {blocksPage && <BaseDialog.Backdrop className={dialogBackdrop} />}
            <BaseDialog.Viewport className={cn(dialogViewport, !blocksPage && 'pointer-events-none')}>
                <BaseDialog.Popup
                    ref={ref}
                    data-scheme="primary"
                    className={mergeClassName(
                        cn(dialogPopup, 'max-w-lg', !blocksPage && 'pointer-events-auto'),
                        className
                    )}
                    {...props}
                >
                    {children}
                </BaseDialog.Popup>
            </BaseDialog.Viewport>
        </BaseDialog.Portal>
    )
})

export type DialogHeaderProps = {
    children: React.ReactNode
    className?: string
    showCloseButton?: boolean
}

const Header = ({ children, className, showCloseButton = true }: DialogHeaderProps): JSX.Element => (
    <div className={cn('flex shrink-0 items-start justify-between gap-2 pl-4 pr-2.5 pt-3.5', className)}>
        <BaseDialog.Title className="my-0 min-w-0 pt-0.5 text-left text-base font-bold leading-6 text-primary">
            {children}
        </BaseDialog.Title>
        {showCloseButton && (
            <BaseDialog.Close
                render={<Button appearance="flat" aria-label="Close" size="sm" icon={<IconX className="size-4" />} />}
            />
        )}
    </div>
)

const Title = withClassName(BaseDialog.Title, dialogTitle)

const Description = withClassName(BaseDialog.Description, dialogDescription)

export const scrollBodyRoot = 'flex min-h-0 grow flex-col'
export const scrollBodyViewport = 'h-auto min-h-0 grow overscroll-contain'

const Body = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<'div'>>(function DialogBody(
    { className, ...props },
    ref
) {
    return (
        <ScrollArea.Root className={scrollBodyRoot}>
            <ScrollArea.Viewport
                ref={ref}
                className={cn(`${scrollBodyViewport} flex flex-col ${surfacePaddings.md}`, className)}
                {...props}
            />
            <ScrollArea.Scrollbar>
                <ScrollArea.Thumb />
            </ScrollArea.Scrollbar>
        </ScrollArea.Root>
    )
})
export type DialogFooterProps = React.ComponentPropsWithoutRef<'div'> & {
    separator?: boolean
}

const Footer = React.forwardRef<HTMLDivElement, DialogFooterProps>(function DialogFooter(
    { className, separator = false, ...props },
    ref
) {
    return (
        <div
            ref={ref}
            className={cn(
                'flex shrink-0 flex-wrap items-center justify-end gap-2 px-4 pb-4',
                separator && `border-t ${surfaceDivider} py-3`,
                className
            )}
            {...props}
        />
    )
})

export type DialogProps = Omit<BaseDialog.Root.Props, 'children'> & {
    trigger?: React.ReactElement
    title: React.ReactNode
    description?: React.ReactNode
    footer?: React.ReactNode
    onFormSubmit?: FormSubmit
    className?: string
    children?: React.ReactNode
}

function TitledDialog({
    trigger,
    title,
    description,
    footer,
    onFormSubmit,
    className,
    children,
    ...props
}: DialogProps): JSX.Element {
    const content = (
        <>
            <Body>
                {description && <Description>{description}</Description>}
                {children}
            </Body>
            {footer && <Footer>{footer}</Footer>}
        </>
    )
    return (
        <Root {...props}>
            {trigger && <BaseDialog.Trigger render={trigger} />}
            <Popup className={className}>
                <Header>{title}</Header>
                {onFormSubmit ? <DialogForm onFormSubmit={onFormSubmit}>{content}</DialogForm> : content}
            </Popup>
        </Root>
    )
}

export const Dialog = Object.assign(TitledDialog, {
    Root,
    Trigger,
    Popup,
    Header,
    Body,
    Footer,
    Title,
    Description,
    Close,
    Form: DialogForm,
    createHandle: BaseDialog.createHandle,
})
