import React from 'react'
import { SplitButton } from 'components/UI/SplitButton'
import { DemoRow, DemoRows } from 'components/UILibraryDocs/DemoLayout'

const looks = [
    { label: 'raised primary', rowLabel: 'primary · main path', appearance: 'raised', variant: 'primary' },
    { label: 'raised secondary', rowLabel: 'raised · default', appearance: 'raised', variant: 'secondary' },
    { label: 'raised danger', rowLabel: 'danger · final delete', appearance: 'raised', variant: 'danger' },
    { label: 'outline', rowLabel: 'outline · beside raised', appearance: 'outline', variant: 'secondary' },
    { label: 'flat', rowLabel: 'flat · toolbars', appearance: 'flat', variant: 'secondary' },
] as const

const sizes = ['sm', 'md', 'lg'] as const

const items = [{ label: 'Save as draft' }, { label: 'Save and publish' }]

export default function Variants(): JSX.Element {
    return (
        <DemoRows>
            {looks.map(({ label, rowLabel, appearance, variant }) => (
                <DemoRow key={label} label={rowLabel}>
                    {sizes.map((size) => (
                        <SplitButton
                            key={size}
                            appearance={appearance}
                            variant={variant}
                            size={size}
                            menuLabel={`More ${label} ${size} save actions`}
                            items={items}
                        >
                            Save
                        </SplitButton>
                    ))}
                </DemoRow>
            ))}
        </DemoRows>
    )
}
