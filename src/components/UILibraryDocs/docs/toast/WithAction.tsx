import React from 'react'
import { Button } from 'components/UI/Button'
import { toast } from 'components/UI/Toast'

export default function ToastWithAction(): JSX.Element {
    const deleteInsight = () =>
        toast('Insight deleted', {
            description: 'It stays in the trash for 30 days.',
            action: { label: 'Undo', onClick: () => toast('Insight restored') },
        })

    return <Button onClick={deleteInsight}>Delete insight</Button>
}
