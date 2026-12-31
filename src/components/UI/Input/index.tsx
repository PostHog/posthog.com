import React from 'react'
import { Input as BaseInput } from '@base-ui/react/input'
import { cn } from '../../../utils'
import { bareInput, fieldAppearanceShape, fieldSizes, inputGroupFor, textInputFor } from '../styles'
import type { FieldAppearance, FieldSize } from '../styles'
import { mergeClassName } from '../utils'
import { inField } from '../Field'
import type { FieldText } from '../Field'

export type InputProps = Omit<BaseInput.Props, 'size' | 'prefix'> &
    FieldText & {
        size?: FieldSize
        appearance?: FieldAppearance
        prefix?: React.ReactNode
        suffix?: React.ReactNode
    }

const adornment = 'flex shrink-0 items-center text-secondary [&>svg]:size-4'

export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
    { size = 'md', appearance = 'inset', label, description, error, validate, prefix, suffix, className, ...props },
    ref
) {
    const input = React.useRef<HTMLInputElement>(null)
    React.useImperativeHandle(ref, () => input.current as HTMLInputElement)
    const shape = `${fieldSizes[size]} ${fieldAppearanceShape[appearance]}`
    if (!prefix && !suffix) {
        return inField(
            { label, description, error, validate },
            <BaseInput
                ref={input}
                className={mergeClassName(`${textInputFor(appearance)} ${shape}`, className)}
                {...props}
            />
        )
    }
    return inField(
        { label, description, error, validate, disabled: props.disabled, name: props.name },
        <div
            className={cn(
                inputGroupFor(appearance),
                shape,
                'min-h-0 gap-2',
                typeof className === 'string' && className
            )}
            data-disabled={props.disabled ? '' : undefined}
            data-invalid={error ? '' : undefined}
            onMouseDown={(event) => {
                if ((event.target as HTMLElement).closest('input, button, a')) return
                event.preventDefault()
                input.current?.focus()
            }}
        >
            {prefix && <span className={adornment}>{prefix}</span>}
            <BaseInput ref={input} className={cn(bareInput, 'text-inherit')} {...props} />
            {suffix && <span className={adornment}>{suffix}</span>}
        </div>
    )
})
