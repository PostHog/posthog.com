import React from 'react'
import { AlertDialog as BaseAlertDialog } from '@base-ui/react/alert-dialog'
import { asButton, Button } from '../Button'
import type { ButtonProps } from '../Button'
import { Dialog } from '../Dialog'
import type { DialogHeaderProps } from '../Dialog'
import { dialogBackdrop, dialogDescription, dialogPopup, dialogTitle, dialogViewport } from '../styles'
import { mergeClassName, withClassName } from '../utils'

export type AlertDialogPopupProps = BaseAlertDialog.Popup.Props & {
    container?: BaseAlertDialog.Portal.Props['container']
}

const Popup = React.forwardRef<HTMLDivElement, AlertDialogPopupProps>(function AlertDialogPopup(
    { className, container, children, ...props },
    ref
) {
    return (
        <BaseAlertDialog.Portal container={container}>
            <BaseAlertDialog.Backdrop className={dialogBackdrop} />
            <BaseAlertDialog.Viewport className={dialogViewport}>
                <BaseAlertDialog.Popup
                    ref={ref}
                    data-scheme="primary"
                    className={mergeClassName(`${dialogPopup} max-w-lg`, className)}
                    {...props}
                >
                    {children}
                </BaseAlertDialog.Popup>
            </BaseAlertDialog.Viewport>
        </BaseAlertDialog.Portal>
    )
})

const Title = withClassName(BaseAlertDialog.Title, dialogTitle)

const Description = withClassName(BaseAlertDialog.Description, dialogDescription)

const Header = ({ showCloseButton = false, ...props }: DialogHeaderProps): JSX.Element => (
    <Dialog.Header {...props} showCloseButton={showCloseButton} />
)

type PendingAction = { pending: boolean; run: (action: () => unknown) => Promise<void> }

const PendingActionContext = React.createContext<PendingAction | null>(null)

function Root<Payload>({ onOpenChange, actionsRef, ...props }: BaseAlertDialog.Root.Props<Payload>): JSX.Element {
    const [pending, setPending] = React.useState(false)
    const isPending = React.useRef(false)
    const ownActions = React.useRef<BaseAlertDialog.Root.Actions>(null)
    const actions = actionsRef ?? ownActions

    const pendingAction = React.useMemo<PendingAction>(
        () => ({
            pending,
            run: async (action) => {
                isPending.current = true
                setPending(true)
                try {
                    await action()
                } finally {
                    isPending.current = false
                    setPending(false)
                }
                actions.current?.close()
            },
        }),
        [pending, actions]
    )

    return (
        <PendingActionContext.Provider value={pendingAction}>
            <BaseAlertDialog.Root<Payload>
                {...props}
                actionsRef={actions}
                onOpenChange={(open, details) => {
                    if (isPending.current) {
                        details.cancel()
                        return
                    }
                    onOpenChange?.(open, details)
                }}
            />
        </PendingActionContext.Provider>
    )
}

const Trigger = asButton<BaseAlertDialog.Trigger.Props>(BaseAlertDialog.Trigger, 'AlertDialogTrigger')

const ButtonClose = asButton<BaseAlertDialog.Close.Props>(BaseAlertDialog.Close, 'AlertDialogButtonClose')

const Close = React.forwardRef<HTMLElement, React.ComponentPropsWithoutRef<typeof ButtonClose>>(
    function AlertDialogClose(props, ref) {
        const pendingAction = React.useContext(PendingActionContext)
        return <ButtonClose ref={ref} {...props} disabled={pendingAction?.pending || props.disabled} />
    }
)

export type AlertDialogActionProps = Omit<ButtonProps, 'onClick'> & { onClick: () => unknown }

const Action = React.forwardRef<HTMLElement, AlertDialogActionProps>(function AlertDialogAction(
    { onClick, ...props },
    ref
) {
    const pendingAction = React.useContext(PendingActionContext)
    if (!pendingAction) throw new Error('AlertDialog.Action requires AlertDialog.Root')
    return <Button ref={ref} loading={pendingAction.pending} {...props} onClick={() => pendingAction.run(onClick)} />
})

export type AlertDialogProps = Omit<BaseAlertDialog.Root.Props, 'children'> &
    Pick<ButtonProps, 'variant'> & {
        trigger?: React.ReactElement
        title: React.ReactNode
        description?: React.ReactNode
        confirmLabel: React.ReactNode
        cancelLabel?: React.ReactNode
        onConfirm: () => unknown
        className?: string
        children?: React.ReactNode
    }

function ConfirmDialog({
    trigger,
    title,
    description,
    confirmLabel,
    cancelLabel = 'Cancel',
    onConfirm,
    variant = 'primary',
    className,
    children,
    ...props
}: AlertDialogProps): JSX.Element {
    return (
        <Root {...props}>
            {trigger && <BaseAlertDialog.Trigger render={trigger} />}
            <Popup className={className}>
                <Header>{title}</Header>
                {(description || children) && (
                    <Dialog.Body>
                        {description && <Description>{description}</Description>}
                        {children}
                    </Dialog.Body>
                )}
                <Dialog.Footer>
                    <Close>{cancelLabel}</Close>
                    <Action variant={variant} onClick={onConfirm}>
                        {confirmLabel}
                    </Action>
                </Dialog.Footer>
            </Popup>
        </Root>
    )
}

export const AlertDialog = Object.assign(ConfirmDialog, {
    Root,
    Trigger,
    Popup,
    Header,
    Body: Dialog.Body,
    Footer: Dialog.Footer,
    Title,
    Description,
    Close,
    Action,
    createHandle: BaseAlertDialog.createHandle,
})
