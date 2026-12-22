import React from 'react'
import { Note } from 'components/UI/Note'
import { Button } from 'components/UI/Button'
export default function WithAction(): JSX.Element {
    return (
        <div className="space-y-4">
            {([640, 320] as const).map((width) => (
                <div key={width} className="space-y-1" style={{ width: `min(100%, ${width}px)` }}>
                    <div className="text-xs text-secondary">Maximum width: {width}px</div>
                    <Note
                        color="warning"
                        title="Check your settings"
                        action={
                            <Button to="/docs" size="sm" appearance="raised">
                                Read the docs
                            </Button>
                        }
                    >
                        <p>Read the guide before you change the configuration.</p>
                    </Note>
                </div>
            ))}
        </div>
    )
}
