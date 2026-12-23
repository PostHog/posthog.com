import React, { useState } from 'react'
import { Button } from 'components/UI/Button'
import { Dialog } from 'components/UI/Dialog'
import { Form } from 'components/UI/Form'
import { Input } from 'components/UI/Input'

const initialDashboards = [
    { id: 'growth', name: 'Growth' },
    { id: 'revenue', name: 'Revenue' },
    { id: 'retention', name: 'Retention' },
]

export default function DialogControlled(): JSX.Element {
    const [dashboards, setDashboards] = useState(initialDashboards)
    const [renamingId, setRenamingId] = useState(initialDashboards[0].id)
    const [open, setOpen] = useState(false)
    const renaming = dashboards.find(({ id }) => id === renamingId)

    const rename = (name: string): void =>
        setDashboards(dashboards.map((dashboard) => (dashboard.id === renamingId ? { ...dashboard, name } : dashboard)))

    return (
        <>
            <ul className="m-0 flex w-full max-w-sm list-none flex-col gap-2 p-0 text-sm">
                {dashboards.map(({ id, name }) => (
                    <li key={id} className="flex items-center justify-between gap-3">
                        {name}
                        <Button
                            size="sm"
                            onClick={() => {
                                setRenamingId(id)
                                setOpen(true)
                            }}
                        >
                            Rename
                        </Button>
                    </li>
                ))}
            </ul>
            <Dialog
                className="max-w-md"
                open={open}
                onOpenChange={setOpen}
                title="Rename dashboard"
                onFormSubmit={(values) => rename(String(values.name))}
                footer={
                    <>
                        <Dialog.Close>Cancel</Dialog.Close>
                        <Form.Submit>Save</Form.Submit>
                    </>
                }
            >
                <Input label="Name" name="name" required defaultValue={renaming?.name} />
            </Dialog>
        </>
    )
}
