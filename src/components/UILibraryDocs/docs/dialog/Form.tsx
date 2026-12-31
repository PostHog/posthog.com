import React from 'react'
import { Button } from 'components/UI/Button'
import { Dialog } from 'components/UI/Dialog'
import { Form } from 'components/UI/Form'
import { Input } from 'components/UI/Input'

const sendInvite = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 600))

export default function DialogForm(): JSX.Element {
    return (
        <Dialog
            className="max-w-md"
            trigger={<Button appearance="raised">Invite a teammate</Button>}
            title="Invite a teammate"
            description="They get access to every project in Hogflix."
            onFormSubmit={sendInvite}
            footer={
                <>
                    <Dialog.Close>Cancel</Dialog.Close>
                    <Form.Submit>Send invite</Form.Submit>
                </>
            }
        >
            <Input label="Email" name="email" type="email" required placeholder="max@hogflix.com" />
        </Dialog>
    )
}
