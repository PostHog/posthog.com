import React from 'react'
import { Tooltip } from '../Tooltip'
import { splitProps } from '../utils'
import { ButtonCore } from './core'
import type { ButtonCoreProps, ButtonLinkProps, ButtonProps } from './core'

type AlsoLink<LinkProps, ButtonComponent> = ((props: LinkProps & React.RefAttributes<HTMLElement>) => JSX.Element) &
    ButtonComponent

type WithTooltip<Props> = Props & { tooltip?: React.ReactNode }

export const Button = React.forwardRef<HTMLElement, ButtonProps | WithTooltip<ButtonLinkProps>>(function Button(
    { tooltip, ...props },
    ref
) {
    return (
        <Tooltip content={tooltip === true ? props['aria-label'] : tooltip}>
            <ButtonCore ref={ref} {...(props as ButtonCoreProps)} />
        </Tooltip>
    )
}) as unknown as AlsoLink<
    WithTooltip<ButtonLinkProps>,
    React.ForwardRefExoticComponent<React.PropsWithoutRef<ButtonProps> & React.RefAttributes<HTMLElement>>
>

const buttonPartLookNames = ['appearance', 'variant', 'size', 'icon', 'iconEnd', 'loading', 'tooltip'] as const

export type ButtonPartLook = Pick<ButtonProps, (typeof buttonPartLookNames)[number]>

export function asButton<Props extends { render?: unknown }>(
    Part: React.ElementType,
    displayName: string
): React.ForwardRefExoticComponent<React.PropsWithoutRef<Props & ButtonPartLook> & React.RefAttributes<HTMLElement>> {
    const ButtonPart = React.forwardRef<HTMLElement, Props & ButtonPartLook>(function ButtonPart(props, ref) {
        const [look, partProps] = splitProps(props as ButtonPartLook & { render?: unknown }, buttonPartLookNames)
        return <Part ref={ref} {...partProps} render={partProps.render ?? <Button {...look} />} />
    })
    ButtonPart.displayName = displayName
    return ButtonPart as unknown as React.ForwardRefExoticComponent<
        React.PropsWithoutRef<Props & ButtonPartLook> & React.RefAttributes<HTMLElement>
    >
}

export { ButtonGroup } from './core'
export type {
    ButtonAppearance,
    ButtonConfirm,
    ButtonGroupOrientation,
    ButtonGroupProps,
    ButtonIconPosition,
    ButtonLinkProps,
    ButtonProps,
    ButtonSize,
    ButtonVariant,
} from './core'
