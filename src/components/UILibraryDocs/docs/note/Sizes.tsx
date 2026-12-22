import React from 'react'
import { Note } from 'components/UI/Note'
import { DemoColumn, DemoColumns } from 'components/UILibraryDocs/DemoLayout'

export default function Sizes(): JSX.Element {
    return (
        <DemoColumns>
            {(['sm', 'md'] as const).map((size) => (
                <DemoColumn key={size} label={size === 'md' ? 'md · default' : 'sm · dense UI'}>
                    <Note size={size} title="Check your plan">
                        <p>Session replay counts toward your monthly quota.</p>
                    </Note>
                </DemoColumn>
            ))}
        </DemoColumns>
    )
}
