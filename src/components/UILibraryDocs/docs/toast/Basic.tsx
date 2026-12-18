import React, { useState } from 'react'
import { Button } from 'components/UI/Button'
import { toast } from 'components/UI/Toast'

export default function ToastBasic(): JSX.Element {
    const [savedCount, setSavedCount] = useState(0)

    const saveInsight = () => {
        const next = savedCount + 1
        setSavedCount(next)
        toast(`Insight ${next} saved`, { description: 'You can find it in your saved insights.' })
    }

    return <Button onClick={saveInsight}>Show a toast</Button>
}
