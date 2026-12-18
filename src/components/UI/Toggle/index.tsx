import React from 'react'
import { Toggle as BaseToggle } from '@base-ui/react/toggle'
import { ToggleGroup as BaseToggleGroup } from '@base-ui/react/toggle-group'
import { cn } from '../../../utils'
import { Button, ButtonGroup } from '../Button'
import type { ButtonAppearance, ButtonSize, ButtonVariant } from '../Button'
import { toOption } from '../utils'
import type { Option } from '../utils'

export type ToggleAppearance = ButtonAppearance
export type ToggleVariant = ButtonVariant

const flatToggleText = 'text-secondary data-[pressed]:text-primary'

const ToggleGroupLookContext = React.createContext<{ appearance: ToggleAppearance; variant: ToggleVariant } | null>(
    null
)

export type ToggleProps = Omit<BaseToggle.Props, 'ref' | 'render' | 'className'> & {
    appearance?: ToggleAppearance
    variant?: ToggleVariant
    size?: ButtonSize
    icon?: React.ReactNode
    className?: string
}

export const Toggle = React.forwardRef<HTMLButtonElement, ToggleProps>(function Toggle(
    { appearance: ownAppearance = 'raised', variant: ownVariant = 'secondary', size = 'md', icon, className, ...props },
    ref
) {
    const group = React.useContext(ToggleGroupLookContext)
    const appearance = group?.appearance ?? ownAppearance
    const variant = group?.variant ?? ownVariant
    return (
        <BaseToggle
            ref={ref}
            render={
                <Button
                    appearance={appearance}
                    variant={variant}
                    size={size}
                    icon={icon}
                    className={cn(appearance === 'flat' && variant === 'secondary' && flatToggleText, className)}
                />
            }
            {...props}
        />
    )
})

type GroupChangeDetails = Parameters<NonNullable<BaseToggleGroup.Props['onValueChange']>>[1]

type ToggleGroupSelection =
    | {
          multiple: true
          required?: boolean
          value?: readonly string[]
          defaultValue?: readonly string[]
          onValueChange?: (value: string[], details: GroupChangeDetails) => void
      }
    | {
          multiple?: false
          required: true
          value?: string | null
          defaultValue?: string | null
          onValueChange?: (value: string, details: GroupChangeDetails) => void
      }
    | {
          multiple?: false
          required?: false
          value?: string | null
          defaultValue?: string | null
          onValueChange?: (value: string | null, details: GroupChangeDetails) => void
      }

export type ToggleGroupProps = Omit<
    BaseToggleGroup.Props,
    'ref' | 'render' | 'className' | 'multiple' | 'value' | 'defaultValue' | 'onValueChange'
> &
    ToggleGroupSelection & {
        appearance?: ToggleAppearance
        variant?: ToggleVariant
        size?: ButtonSize
        className?: string
        options?: readonly (string | Option<string>)[]
    }

function pressedList(value: string | null | readonly string[] | undefined): string[] | undefined {
    if (value === undefined) return undefined
    if (value === null) return []
    return typeof value === 'string' ? [value] : [...value]
}

export const ToggleGroup = React.forwardRef<HTMLDivElement, ToggleGroupProps>(function ToggleGroup(
    {
        appearance = 'raised',
        variant = 'secondary',
        size = 'md',
        className,
        required = false,
        multiple = false,
        orientation = 'horizontal',
        disabled,
        value,
        defaultValue,
        onValueChange,
        options,
        children,
        ...props
    },
    ref
) {
    const look = React.useMemo(() => ({ appearance, variant }), [appearance, variant])
    const notify = onValueChange as ((value: unknown, details: GroupChangeDetails) => void) | undefined
    return (
        <ToggleGroupLookContext.Provider value={look}>
            <BaseToggleGroup
                ref={ref}
                render={
                    <ButtonGroup
                        appearance={appearance}
                        variant={variant}
                        size={size}
                        disabled={disabled}
                        orientation={orientation}
                        className={className}
                    />
                }
                {...props}
                value={pressedList(value)}
                defaultValue={pressedList(defaultValue)}
                disabled={disabled}
                orientation={orientation}
                multiple={multiple}
                onValueChange={(pressed, details) => {
                    if (required && pressed.length === 0) {
                        details.cancel()
                        return
                    }
                    notify?.(multiple ? pressed : pressed[0] ?? null, details)
                }}
            >
                {options?.map(toOption).map((option) => (
                    <Toggle key={option.value} value={option.value} disabled={option.disabled}>
                        {option.label}
                    </Toggle>
                ))}
                {children}
            </BaseToggleGroup>
        </ToggleGroupLookContext.Provider>
    )
})
