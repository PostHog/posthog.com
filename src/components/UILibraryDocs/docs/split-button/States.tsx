import React from 'react'
import { SplitButton } from 'components/UI/SplitButton'
import { DemoRow, DemoRows } from 'components/UILibraryDocs/DemoLayout'

const items = [{ label: 'Save as draft' }]

export default function States(): JSX.Element {
    return (
        <DemoRows>
            <DemoRow label="Disabled">
                <SplitButton disabled menuLabel="More save actions" items={items}>
                    Save
                </SplitButton>
            </DemoRow>
            <DemoRow label="Loading">
                <SplitButton variant="primary" loading menuLabel="More save actions" items={items}>
                    Save
                </SplitButton>
            </DemoRow>
        </DemoRows>
    )
}
