import React from 'react'
import OSButton from 'components/OSButton'

type ApprovalProps = {
    message: string
    handleConfirm?: React.MouseEventHandler
}

export function Approval({ message, handleConfirm }: ApprovalProps) {
    return (
        <div className="border border-primary bg-accent rounded p-4 space-y-3">
            <h3 className="text-base font-bold m-0">Thanks for posting</h3>
            <p className="text-sm m-0">{message}</p>
            <OSButton variant="primary" onClick={handleConfirm}>
                Got it
            </OSButton>
        </div>
    )
}
