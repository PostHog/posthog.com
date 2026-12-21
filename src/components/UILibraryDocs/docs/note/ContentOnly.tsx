import React from 'react'
import { Note } from 'components/UI/Note'
export default function ContentOnly(): JSX.Element {
    return (
        <div className="space-y-3">
            <Note color="success">
                <p>Your data source is ready.</p>
            </Note>
            <Note color="neutral" size="sm" icon={false}>
                <p>This SDK sends events in batches.</p>
            </Note>
        </div>
    )
}
