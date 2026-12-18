import React from 'react'
import { Button } from 'components/UI/Button'
import { DemoRow, DemoRows } from 'components/UILibraryDocs/DemoLayout'

const DELETE_MS = 1200

function wait(): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, DELETE_MS))
}

export default function Confirm(): JSX.Element {
    const [deleted, setDeleted] = React.useState(0)
    return (
        <DemoRows>
            <DemoRow label="title only">
                <Button variant="danger" confirm="Delete this project?" onClick={() => setDeleted(deleted + 1)}>
                    Delete project
                </Button>
                <span className="text-13 text-muted">Deleted {deleted} times</span>
            </DemoRow>
            <DemoRow label="with details">
                <Button
                    confirm={{
                        title: 'Reset the API key?',
                        description: 'Apps that use the old key stop working.',
                        confirmLabel: 'Reset',
                    }}
                    onClick={wait}
                >
                    Reset key
                </Button>
            </DemoRow>
        </DemoRows>
    )
}
