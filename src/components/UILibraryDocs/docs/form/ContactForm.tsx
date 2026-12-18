import React, { useState } from 'react'
import { Fieldset } from 'components/UI/Fieldset'
import { Form } from 'components/UI/Form'
import { Input } from 'components/UI/Input'
import { Textarea } from 'components/UI/Textarea'

export default function ContactForm(): JSX.Element {
    const [sentFrom, setSentFrom] = useState<string | null>(null)

    return (
        <Form className="max-w-md" onFormSubmit={(values) => setSentFrom(String(values.email))}>
            <Fieldset legend="Contact sales">
                <Input label="Work email" name="email" type="email" required placeholder="max@posthog.com" />
                <Textarea
                    label="Message"
                    name="message"
                    required
                    autoExpand
                    placeholder="What do you want to talk about?"
                />
            </Fieldset>
            <div className="flex items-center gap-3">
                <Form.Submit>Send</Form.Submit>
                {sentFrom && <span className="text-sm text-secondary">Sent from {sentFrom}</span>}
            </div>
        </Form>
    )
}
