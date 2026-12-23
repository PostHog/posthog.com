import React from 'react'
import { Button } from 'components/UI/Button'
import { Dialog } from 'components/UI/Dialog'

export default function DialogTitleBar(): JSX.Element {
    return (
        <Dialog
            trigger={<Button>Share insight</Button>}
            title="Share insight"
            description="Anyone with the link can see this insight. They cannot change it."
            footer={
                <>
                    <Dialog.Close>Cancel</Dialog.Close>
                    <Dialog.Close variant="primary">Copy link</Dialog.Close>
                </>
            }
        />
    )
}
