import React from 'react'
import { AlertDialog } from 'components/UI/AlertDialog'
import { Button } from 'components/UI/Button'

export default function AlertDialogConfirm(): JSX.Element {
    return (
        <AlertDialog
            trigger={<Button>Discard draft</Button>}
            title="Discard draft?"
            description="Your changes to this draft are lost. You cannot undo this."
            confirmLabel="Discard"
            variant="danger"
            onConfirm={() => undefined}
        />
    )
}
