import React, { useState } from 'react'
import { Menu } from 'components/UI/Menu'

export default function MenuCheckboxItems(): JSX.Element {
    const [showGrid, setShowGrid] = useState(true)
    const [showLegend, setShowLegend] = useState(false)

    return (
        <Menu
            label="View"
            items={[
                { label: 'Show grid', checked: showGrid, onCheckedChange: setShowGrid },
                { label: 'Show legend', checked: showLegend, onCheckedChange: setShowLegend },
                'separator',
                { label: 'Reset view' },
            ]}
        />
    )
}
