import React from 'react'
import { Banner } from 'components/UI/Banner'
import { Button } from 'components/UI/Button'
export default function WithAction(): JSX.Element {
    return (
        <div className="space-y-4">
            {([640, 320] as const).map((width) => (
                <div key={width} className="space-y-1" style={{ width: `min(100%, ${width}px)` }}>
                    <div className="text-xs text-secondary">Maximum width: {width}px</div>
                    <Banner
                        title="Product updates"
                        action={
                            <Button to="/changelog" appearance="raised" variant="primary" size="sm">
                                View changelog
                            </Button>
                        }
                    >
                        Read the latest product updates.
                    </Banner>
                </div>
            ))}
        </div>
    )
}
