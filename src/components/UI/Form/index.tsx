import React from 'react'
import { Form as BaseForm } from '@base-ui/react/form'
import { Button } from '../Button'
import type { ButtonProps } from '../Button'
import { InsideFormContext, withClassName } from '../utils'

const SubmittingContext = React.createContext(false)

const StyledForm = withClassName(BaseForm, 'flex flex-col gap-4')

export type FormProps = React.ComponentPropsWithoutRef<typeof StyledForm>
export type FormSubmit = NonNullable<FormProps['onFormSubmit']>

const FormRoot = React.forwardRef<HTMLFormElement, FormProps>(function Form({ onFormSubmit, ...props }, ref) {
    const [submitting, setSubmitting] = React.useState(false)
    const submit = async (...submission: Parameters<FormSubmit>): Promise<void> => {
        setSubmitting(true)
        try {
            await onFormSubmit?.(...submission)
        } finally {
            setSubmitting(false)
        }
    }
    return (
        <InsideFormContext.Provider value>
            <SubmittingContext.Provider value={submitting}>
                <StyledForm ref={ref} onFormSubmit={onFormSubmit && submit} {...props} />
            </SubmittingContext.Provider>
        </InsideFormContext.Provider>
    )
}) as typeof StyledForm

const Submit = React.forwardRef<HTMLElement, ButtonProps>(function FormSubmit(props, ref) {
    const submitting = React.useContext(SubmittingContext)
    return <Button ref={ref} type="submit" appearance="raised" variant="primary" loading={submitting} {...props} />
})

export const Form = Object.assign(FormRoot, { Submit })
