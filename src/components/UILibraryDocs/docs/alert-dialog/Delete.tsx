import React from 'react'
import { AlertDialog } from 'components/UI/AlertDialog'
import { Button } from 'components/UI/Button'

const deleteDelay = 1200

const deleteProject = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, deleteDelay))

export default function AlertDialogDelete(): JSX.Element {
    return (
        <AlertDialog
            trigger={<Button>Delete project</Button>}
            title="Delete project?"
            description="This deletes all events, insights, and recordings in Hogflix. You cannot undo this."
            confirmLabel="Delete project"
            variant="danger"
            onConfirm={deleteProject}
        />
    )
}
