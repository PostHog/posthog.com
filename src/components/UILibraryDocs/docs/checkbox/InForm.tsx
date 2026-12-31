import React from 'react'
import { CheckboxGroup } from 'components/UI/Checkbox'
import { Form } from 'components/UI/Form'

const products = [
    { value: 'analytics', label: 'Product analytics' },
    { value: 'replay', label: 'Session replay' },
    { value: 'flags', label: 'Feature flags' },
]

export default function CheckboxGroupInForm(): JSX.Element {
    const [submitted, setSubmitted] = React.useState<string>()
    return (
        <Form
            onFormSubmit={(values) => setSubmitted(JSON.stringify(values))}
            className="flex flex-col items-start gap-3"
        >
            <CheckboxGroup name="products" label="Products" options={products} defaultValue={['replay']} />
            <Form.Submit>Save</Form.Submit>
            {submitted && <code className="text-13 text-secondary">{submitted}</code>}
        </Form>
    )
}
