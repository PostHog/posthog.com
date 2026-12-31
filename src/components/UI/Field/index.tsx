import React from 'react'
import { Field as BaseField } from '@base-ui/react/field'
import { Fieldset as BaseFieldset } from '@base-ui/react/fieldset'
import { controlLabel, fieldAppearanceShape, fieldSizes, textInputFor } from '../styles'
import type { FieldAppearance, FieldSize } from '../styles'
import { InsideFormContext, mergeClassName, useId, withClassName } from '../utils'

const StyledRoot = withClassName(BaseField.Root, 'flex flex-col gap-1')

const Root = React.forwardRef<HTMLDivElement, BaseField.Root.Props>(function FieldRoot(
    { validationMode, ...props },
    ref
) {
    const insideForm = React.useContext(InsideFormContext)
    return <StyledRoot ref={ref} validationMode={validationMode ?? (insideForm ? undefined : 'onBlur')} {...props} />
})

const Label = withClassName(BaseField.Label, controlLabel)

export type FieldControlProps = Omit<BaseField.Control.Props, 'size'> & {
    size?: FieldSize
    appearance?: FieldAppearance
}

const Control = React.forwardRef<HTMLInputElement, FieldControlProps>(function FieldControl(
    { size = 'md', appearance = 'inset', className, ...props },
    ref
) {
    return (
        <BaseField.Control
            ref={ref}
            className={mergeClassName(
                `${textInputFor(appearance)} ${fieldSizes[size]} ${fieldAppearanceShape[appearance]}`,
                className
            )}
            {...props}
        />
    )
})

const Description = withClassName(BaseField.Description, 'm-0 text-13 text-secondary')

const errorReveal =
    'grid grid-rows-[1fr] transition-[grid-template-rows,opacity,margin-top] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] data-[ending-style]:duration-150 data-[starting-style]:-mt-1 data-[starting-style]:grid-rows-[0fr] data-[starting-style]:opacity-0 data-[ending-style]:-mt-1 data-[ending-style]:grid-rows-[0fr] data-[ending-style]:opacity-0 motion-reduce:transition-none'

const ErrorMessage = React.forwardRef<HTMLDivElement, Omit<BaseField.Error.Props, 'render'>>(function FieldError(
    { className, ...props },
    ref
) {
    return (
        <BaseField.Error
            ref={ref}
            className={mergeClassName(`m-0 text-13 text-red dark:text-yellow ${errorReveal}`, className)}
            render={(errorProps) => (
                <div {...errorProps}>
                    <span className="min-h-0 overflow-hidden">{errorProps.children}</span>
                </div>
            )}
            {...props}
        />
    )
})

export type FieldText = {
    label?: React.ReactNode
    description?: React.ReactNode
    error?: React.ReactNode
    validate?: BaseField.Root.Props['validate']
}

export type FieldProps = BaseField.Root.Props & FieldText

const LabeledField = React.forwardRef<HTMLDivElement, FieldProps>(function Field(
    { label, description, error, children, ...props },
    ref
) {
    const hasError = Boolean(error)
    return (
        <Root ref={ref} invalid={hasError || undefined} {...props}>
            {label && <Label>{label}</Label>}
            {children}
            {description && <Description>{description}</Description>}
            {hasError ? <ErrorMessage match>{error}</ErrorMessage> : <ErrorMessage />}
        </Root>
    )
})

export const Field = Object.assign(LabeledField, {
    Root,
    Label,
    Control,
    Description,
    Error: ErrorMessage,
    Validity: BaseField.Validity,
})

export function inField(
    { label, description, error, validate, disabled, name }: FieldText & { disabled?: boolean; name?: string },
    control: React.ReactElement,
    controlShowsLabel = false
): React.ReactElement {
    if (!label && !description && !error && !validate) return inNamedField(name ?? control.props.name, control)
    return (
        <Field
            label={controlShowsLabel ? undefined : label}
            description={description}
            error={error}
            validate={validate}
            disabled={disabled ?? control.props.disabled}
        >
            {control}
        </Field>
    )
}

export function inGroupField(
    { label, description, error, validate, name }: FieldText & { name?: string },
    group: React.ReactElement,
    children: React.ReactNode
): React.ReactElement {
    if (!label && !description && !error && !validate && !name) {
        return React.cloneElement(group, undefined, children)
    }
    return (
        <Field name={name} description={description} error={error} validate={validate}>
            <BaseFieldset.Root render={group}>
                {label && <BaseFieldset.Legend className={controlLabel}>{label}</BaseFieldset.Legend>}
                {children}
            </BaseFieldset.Root>
        </Field>
    )
}

const inlineLabel = 'flex items-center gap-2 text-sm text-primary has-[[data-disabled]]:text-muted'

export function inNamedField(name: string | undefined, control: React.ReactElement): React.ReactElement {
    return name ? React.createElement(BaseField.Root, { name, className: 'contents' }, control) : control
}

const describedInlineLabel = inlineLabel.replace('items-center', 'items-start')

type LabelText = { label?: React.ReactNode; description?: React.ReactNode }

export function labeledControl<Component extends React.ElementType>(
    Control: Component,
    defaultChildren: React.ReactNode
): React.ForwardRefExoticComponent<React.ComponentPropsWithRef<Component> & LabelText> {
    const LabeledControl = React.forwardRef<unknown, LabelText & { children?: React.ReactNode }>(
        function LabeledControl({ label, description, children = defaultChildren, ...props }, ref) {
            const id = useId()
            const described = Boolean(label && description)
            const labelId = `${id}-label`
            const descriptionId = `${id}-description`
            const control = React.createElement(
                Control,
                {
                    ...props,
                    ...(described && { 'aria-labelledby': labelId, 'aria-describedby': descriptionId }),
                    ref,
                },
                children
            )
            const name = (props as { name?: string }).name
            if (!label) return inNamedField(name, control)
            if (!description) {
                return inNamedField(name, React.createElement('label', { className: inlineLabel }, control, label))
            }
            return inNamedField(
                name,
                React.createElement(
                    'label',
                    { className: describedInlineLabel },
                    control,
                    React.createElement(
                        'span',
                        { className: 'flex flex-col' },
                        React.createElement('span', { id: labelId }, label),
                        React.createElement(
                            'span',
                            { id: descriptionId, className: 'text-13 text-secondary' },
                            description
                        )
                    )
                )
            )
        }
    )
    return LabeledControl as unknown as React.ForwardRefExoticComponent<
        React.ComponentPropsWithRef<Component> & LabelText
    >
}
