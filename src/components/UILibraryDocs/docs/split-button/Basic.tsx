import React from 'react'
import { SplitButton } from 'components/UI/SplitButton'

export default function Basic(): JSX.Element {
    const [status, setStatus] = React.useState('Unsaved insight')
    return (
        <div className="flex flex-col items-start gap-3">
            <SplitButton
                variant="primary"
                onClick={() => setStatus('Insight saved')}
                menuLabel="More save actions"
                items={[
                    { label: 'Save as draft', onClick: () => setStatus('Draft saved') },
                    { label: 'Save and publish', onClick: () => setStatus('Insight published') },
                ]}
            >
                Save
            </SplitButton>
            <span role="status" className="text-sm text-secondary">
                {status}
            </span>
        </div>
    )
}
