import React from 'react'
import { Button } from 'components/UI/Button'
import { toast } from 'components/UI/Toast'

export default function Types(): JSX.Element {
    return (
        <div className="flex flex-wrap gap-2">
            {(['success', 'error', 'warning', 'info'] as const).map((type) => (
                <Button
                    key={type}
                    onClick={() => toast[type](type, { description: 'This toast shows a status icon.' })}
                >
                    {type}
                </Button>
            ))}
        </div>
    )
}
