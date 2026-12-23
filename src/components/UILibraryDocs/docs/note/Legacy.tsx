import React from 'react'
import { IconCheck, IconLightBulb } from '@posthog/icons'
import { Note } from 'components/UI/Note'

export default function CustomIcons(): JSX.Element {
    return (
        <div className="flex flex-col gap-3">
            <Note color="warning" icon={<IconLightBulb />} title="Next step">
                <p>Connect your data source.</p>
            </Note>
            <Note color="success" icon={<IconCheck />}>
                <p>Your data source is ready.</p>
            </Note>
        </div>
    )
}
