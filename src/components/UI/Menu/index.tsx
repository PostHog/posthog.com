import React from 'react'
import { Menu as BaseMenu } from '@base-ui/react/menu'
import { IconCheck, IconChevronRight } from '@posthog/icons'
import {
    menuGroupLabel,
    menuItem,
    menuItemIndicator,
    menuItemWithIndicator,
    menuPopup,
    menuPopupScroll,
    menuSeparator,
    positionerLayer,
} from '../styles'
import { asButton, Button } from '../Button'
import { Kbd } from '../Kbd'
import { iconSlot, linkTargetProps, mergeClassName, positionerPropNames, splitProps, withClassName } from '../utils'
import type { LinkTarget, PositionerPropName } from '../utils'
import { truncateTextChildren } from '../truncation'

export type MenuPopupProps = BaseMenu.Popup.Props &
    Pick<BaseMenu.Positioner.Props, PositionerPropName> & {
        container?: BaseMenu.Portal.Props['container']
    }

const InsideSubmenuContext = React.createContext(false)

function SubmenuRoot(props: BaseMenu.SubmenuRoot.Props): JSX.Element {
    return (
        <InsideSubmenuContext.Provider value>
            <BaseMenu.SubmenuRoot {...props} />
        </InsideSubmenuContext.Provider>
    )
}

const submenuPosition = { side: 'inline-end', align: 'start', sideOffset: 0, alignOffset: -5 } as const

const Popup = React.forwardRef<HTMLDivElement, MenuPopupProps>(function MenuPopup(
    { className, container, children, ...props },
    ref
) {
    const [positionerProps, popupProps] = splitProps(props, positionerPropNames)
    const defaultPosition = React.useContext(InsideSubmenuContext) ? submenuPosition : { sideOffset: 4 }

    return (
        <BaseMenu.Portal container={container}>
            <BaseMenu.Positioner {...defaultPosition} {...positionerProps} className={positionerLayer}>
                <BaseMenu.Popup
                    ref={ref}
                    data-scheme="primary"
                    className={mergeClassName(menuPopup, className)}
                    {...popupProps}
                >
                    <div className={menuPopupScroll}>{children}</div>
                </BaseMenu.Popup>
            </BaseMenu.Positioner>
        </BaseMenu.Portal>
    )
})

type MenuIcon = { icon?: React.ReactNode }

export type MenuItemProps = BaseMenu.Item.Props & MenuIcon & { shortcut?: readonly string[] }

const Item = React.forwardRef<HTMLDivElement, MenuItemProps>(function MenuItem(
    { className, icon, shortcut, children, ...props },
    ref
) {
    return (
        <BaseMenu.Item ref={ref} className={mergeClassName(menuItem, className)} {...props}>
            {iconSlot(icon)}
            {truncateTextChildren(children)}
            {shortcut && <Kbd.Shortcut keys={shortcut} size="sm" className="ml-auto shrink-0 pl-4" />}
        </BaseMenu.Item>
    )
})

const LinkItem = React.forwardRef<HTMLAnchorElement, BaseMenu.LinkItem.Props & MenuIcon & LinkTarget>(
    function MenuLinkItem({ className, icon, to, newWindow, children, ...props }, ref) {
        return (
            <BaseMenu.LinkItem
                ref={ref}
                className={mergeClassName(`${menuItem} no-underline`, className)}
                {...linkTargetProps(to, newWindow)}
                {...props}
            >
                {iconSlot(icon)}
                {truncateTextChildren(children)}
            </BaseMenu.LinkItem>
        )
    }
)

const CheckboxItem = React.forwardRef<HTMLDivElement, BaseMenu.CheckboxItem.Props>(function MenuCheckboxItem(
    { className, children, ...props },
    ref
) {
    return (
        <BaseMenu.CheckboxItem ref={ref} className={mergeClassName(menuItemWithIndicator, className)} {...props}>
            <BaseMenu.CheckboxItemIndicator className={menuItemIndicator}>
                <IconCheck className="size-3.5" />
            </BaseMenu.CheckboxItemIndicator>
            {truncateTextChildren(children)}
        </BaseMenu.CheckboxItem>
    )
})

const RadioItem = React.forwardRef<HTMLDivElement, BaseMenu.RadioItem.Props>(function MenuRadioItem(
    { className, children, ...props },
    ref
) {
    return (
        <BaseMenu.RadioItem ref={ref} className={mergeClassName(menuItemWithIndicator, className)} {...props}>
            <BaseMenu.RadioItemIndicator className={menuItemIndicator}>
                <span className="size-1.5 rounded-full bg-[rgb(var(--text-primary))]" />
            </BaseMenu.RadioItemIndicator>
            {truncateTextChildren(children)}
        </BaseMenu.RadioItem>
    )
})

const SubmenuTrigger = React.forwardRef<HTMLDivElement, BaseMenu.SubmenuTrigger.Props & MenuIcon>(
    function MenuSubmenuTrigger({ className, icon, children, ...props }, ref) {
        return (
            <BaseMenu.SubmenuTrigger
                ref={ref}
                className={mergeClassName(`${menuItem} data-[popup-open]:bg-accent`, className)}
                {...props}
            >
                {iconSlot(icon)}
                {truncateTextChildren(children)}
                <IconChevronRight className="-mr-1 ml-auto size-4 text-secondary" />
            </BaseMenu.SubmenuTrigger>
        )
    }
)

const GroupLabel = withClassName(BaseMenu.GroupLabel, menuGroupLabel)

const Separator = withClassName(BaseMenu.Separator, menuSeparator)

const Trigger = asButton<BaseMenu.Trigger.Props>(BaseMenu.Trigger, 'MenuTrigger')

export type MenuEntry =
    | 'separator'
    | (MenuIcon & {
          label: React.ReactNode
          shortcut?: readonly string[]
          onClick?: () => void
          to?: string
          newWindow?: boolean
          disabled?: boolean
          checked?: boolean
          onCheckedChange?: (checked: boolean) => void
          items?: readonly MenuEntry[]
      })

function entryItems(items: readonly MenuEntry[] | undefined): React.ReactNode {
    return items?.map((entry, index) => {
        if (entry === 'separator') return <Separator key={index} />
        const { label, items: submenuItems, to, newWindow, shortcut, checked, onCheckedChange, ...item } = entry
        if (submenuItems) return <Submenu key={index} label={label} items={submenuItems} {...item} />
        if (checked !== undefined || onCheckedChange) {
            return (
                <CheckboxItem key={index} checked={checked} onCheckedChange={onCheckedChange} disabled={item.disabled}>
                    {label}
                </CheckboxItem>
            )
        }
        if (to !== undefined) {
            return (
                <LinkItem key={index} to={to} newWindow={newWindow} {...item}>
                    {label}
                </LinkItem>
            )
        }
        return (
            <Item key={index} shortcut={shortcut} {...item}>
                {label}
            </Item>
        )
    })
}

type MenuItems = { items?: readonly MenuEntry[] }

function Items({ items }: MenuItems): JSX.Element {
    return <>{entryItems(items)}</>
}

export type MenuSubmenuProps = Omit<MenuPopupProps, 'label'> &
    MenuIcon &
    MenuItems & { label: React.ReactNode; disabled?: boolean; onClick?: () => void }

function Submenu({ label, icon, disabled, onClick, items, children, ...popupProps }: MenuSubmenuProps): JSX.Element {
    return (
        <SubmenuRoot disabled={disabled}>
            <SubmenuTrigger icon={icon} onClick={onClick}>
                {label}
            </SubmenuTrigger>
            <Popup {...popupProps}>
                {entryItems(items)}
                {children}
            </Popup>
        </SubmenuRoot>
    )
}

export type MenuProps = Pick<BaseMenu.Root.Props, 'open' | 'defaultOpen' | 'onOpenChange' | 'modal' | 'disabled'> &
    Pick<BaseMenu.Trigger.Props, 'openOnHover' | 'delay' | 'closeDelay'> &
    Omit<MenuPopupProps, 'label'> &
    MenuItems & {
        label?: React.ReactNode
        trigger?: React.ReactElement
    }

function LabeledMenu({
    label,
    trigger,
    open,
    defaultOpen,
    onOpenChange,
    modal,
    disabled,
    openOnHover,
    delay,
    closeDelay,
    items,
    children,
    ...popupProps
}: MenuProps): JSX.Element {
    return (
        <BaseMenu.Root
            open={open}
            defaultOpen={defaultOpen}
            onOpenChange={onOpenChange}
            modal={modal}
            disabled={disabled}
        >
            <BaseMenu.Trigger
                render={trigger ?? <Button>{label}</Button>}
                openOnHover={openOnHover}
                delay={delay}
                closeDelay={closeDelay}
            />
            <Popup {...popupProps}>
                {entryItems(items)}
                {children}
            </Popup>
        </BaseMenu.Root>
    )
}

export const Menu = Object.assign(LabeledMenu, {
    Root: BaseMenu.Root,
    Trigger,
    Submenu,
    Popup,
    Items,
    Item,
    LinkItem,
    CheckboxItem,
    RadioGroup: BaseMenu.RadioGroup,
    RadioItem,
    Group: BaseMenu.Group,
    GroupLabel,
    Separator,
    SubmenuRoot,
    SubmenuTrigger,
})
