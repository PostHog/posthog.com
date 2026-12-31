import React from 'react'
import { ContextMenu as BaseContextMenu } from '@base-ui/react/context-menu'
import { Menu } from '../Menu'
import type { MenuEntry } from '../Menu'
import { menuPopup, menuPopupScroll, positionerLayer } from '../styles'
import { mergeClassName, positionerPropNames, splitProps } from '../utils'
import type { PositionerPropName } from '../utils'

export type ContextMenuPopupProps = BaseContextMenu.Popup.Props &
    Pick<BaseContextMenu.Positioner.Props, PositionerPropName> & {
        container?: BaseContextMenu.Portal.Props['container']
    }

const Popup = React.forwardRef<HTMLDivElement, ContextMenuPopupProps>(function ContextMenuPopup(
    { className, container, children, ...props },
    ref
) {
    const [positionerProps, popupProps] = splitProps(props, positionerPropNames)

    return (
        <BaseContextMenu.Portal container={container}>
            <BaseContextMenu.Positioner {...positionerProps} className={positionerLayer}>
                <BaseContextMenu.Popup
                    ref={ref}
                    data-scheme="primary"
                    className={mergeClassName(menuPopup, className)}
                    {...popupProps}
                >
                    <div className={menuPopupScroll}>{children}</div>
                </BaseContextMenu.Popup>
            </BaseContextMenu.Positioner>
        </BaseContextMenu.Portal>
    )
})

export type ContextMenuProps = BaseContextMenu.Trigger.Props & { items: readonly MenuEntry[] }

const ItemsContextMenu = React.forwardRef<HTMLDivElement, ContextMenuProps>(function ContextMenu(
    { items, ...props },
    ref
) {
    return (
        <BaseContextMenu.Root>
            <BaseContextMenu.Trigger ref={ref} {...props} />
            <Popup>
                <Menu.Items items={items} />
            </Popup>
        </BaseContextMenu.Root>
    )
})

export const ContextMenu = Object.assign(ItemsContextMenu, {
    Root: BaseContextMenu.Root,
    Trigger: BaseContextMenu.Trigger,
    Popup,
    Item: Menu.Item,
    LinkItem: Menu.LinkItem,
    CheckboxItem: Menu.CheckboxItem,
    RadioGroup: Menu.RadioGroup,
    RadioItem: Menu.RadioItem,
    Group: Menu.Group,
    GroupLabel: Menu.GroupLabel,
    Separator: Menu.Separator,
    SubmenuRoot: Menu.SubmenuRoot,
    SubmenuTrigger: Menu.SubmenuTrigger,
})
