import React from 'react'
import { Toolbar as BaseToolbar } from '@base-ui/react/toolbar'
import { focusRing, neutralHover, neutralLatched, surfaceAppearances, textInput } from '../styles'
import type { SurfaceAppearance } from '../styles'
import { iconSlot, linkTargetProps, mergeClassName, withClassName } from '../utils'
import type { LinkTarget } from '../utils'
import { Tooltip } from '../Tooltip'
import { Menu } from '../Menu'
import type { MenuEntry } from '../Menu'

export type ToolbarRootProps = BaseToolbar.Root.Props & { appearance?: SurfaceAppearance }

const Root = React.forwardRef<HTMLDivElement, ToolbarRootProps>(function ToolbarRoot(
    { appearance = 'raised', className, ...props },
    ref
) {
    return (
        <BaseToolbar.Root
            ref={ref}
            className={mergeClassName(
                `flex w-full items-center gap-1 p-1 data-[orientation=vertical]:w-fit data-[orientation=vertical]:flex-col ${surfaceAppearances[appearance]}`,
                className
            )}
            {...props}
        />
    )
})

const toolbarControl = `inline-flex h-7 min-w-7 shrink-0 select-none items-center justify-center gap-1 rounded border border-transparent px-1.5 text-sm text-primary transition-colors duration-150 ease-out ${neutralHover} ${neutralLatched} data-[disabled]:pointer-events-none data-[disabled]:text-muted motion-reduce:transition-none ${focusRing}`

const Button = React.forwardRef<HTMLButtonElement, BaseToolbar.Button.Props & { icon?: React.ReactNode }>(
    function ToolbarButton({ className, icon, children, ...props }, ref) {
        return (
            <BaseToolbar.Button ref={ref} className={mergeClassName(toolbarControl, className)} {...props}>
                {iconSlot(icon)}
                {children}
            </BaseToolbar.Button>
        )
    }
)

const Link = React.forwardRef<HTMLAnchorElement, BaseToolbar.Link.Props & LinkTarget>(function ToolbarLink(
    { className, to, newWindow, ...props },
    ref
) {
    return (
        <BaseToolbar.Link
            ref={ref}
            className={mergeClassName(`${toolbarControl} no-underline`, className)}
            {...linkTargetProps(to, newWindow)}
            {...props}
        />
    )
})

const Group = withClassName(BaseToolbar.Group, 'flex items-center gap-1 data-[orientation=vertical]:flex-col')

const Separator = withClassName(
    BaseToolbar.Separator,
    'mx-1 self-stretch bg-[rgb(var(--text-primary)/0.14)] data-[orientation=vertical]:w-px data-[orientation=horizontal]:my-1 data-[orientation=horizontal]:h-px'
)

const Input = withClassName(BaseToolbar.Input, `${textInput} h-7 w-auto py-0 text-sm`)

export type ToolbarEntry =
    | 'separator'
    | { label: string; icon?: React.ReactNode; onClick?: () => void; disabled?: boolean; to?: undefined }
    | { label: string; icon?: React.ReactNode; onClick?: () => void; to: string; newWindow?: boolean }
    | { label: string; icon?: React.ReactNode; items: readonly MenuEntry[]; disabled?: boolean; to?: undefined }

export type ToolbarProps = Omit<ToolbarRootProps, 'children'> & {
    items: readonly ToolbarEntry[]
    children?: React.ReactNode
}

function entryControl(entry: Exclude<ToolbarEntry, 'separator'>): React.ReactElement {
    const { label, icon } = entry
    const name = icon ? { 'aria-label': label, icon } : { children: label }
    if ('items' in entry) {
        return <Menu items={entry.items} trigger={<Button disabled={entry.disabled} {...name} />} />
    }
    const { onClick } = entry
    const control =
        entry.to === undefined ? (
            <Button onClick={onClick} disabled={entry.disabled} {...name} />
        ) : (
            <Link to={entry.to} newWindow={entry.newWindow} onClick={onClick} aria-label={name['aria-label']}>
                {iconSlot(icon) ?? label}
            </Link>
        )
    return icon ? <Tooltip content={label}>{control}</Tooltip> : control
}

const ItemsToolbar = React.forwardRef<HTMLDivElement, ToolbarProps>(function Toolbar(
    { items, children, ...props },
    ref
) {
    return (
        <Root ref={ref} {...props}>
            {items.map((entry, index) =>
                entry === 'separator' ? (
                    <Separator key={index} />
                ) : (
                    <React.Fragment key={index}>{entryControl(entry)}</React.Fragment>
                )
            )}
            {children}
        </Root>
    )
})

export const Toolbar = Object.assign(ItemsToolbar, { Root, Button, Link, Group, Separator, Input })
