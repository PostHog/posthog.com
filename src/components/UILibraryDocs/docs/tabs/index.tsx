import React from 'react'
import Link from 'components/Link'
import type { ComponentDoc } from '../../types'
import Horizontal from './Horizontal'
import horizontalSource from '!!../../rawSourceLoader!./Horizontal.tsx?raw'
import Vertical from './Vertical'
import verticalSource from '!!../../rawSourceLoader!./Vertical.tsx?raw'
import Appearances from './Appearances'
import appearancesSource from '!!../../rawSourceLoader!./Appearances.tsx?raw'

export const doc: ComponentDoc = {
    slug: 'tabs',
    importPath: 'components/UI/Tabs',
    importNames: ['Tabs'],
    sourcePath: 'src/components/UI/Tabs',
    baseUi: [{ label: 'Base UI Tabs', url: 'https://base-ui.com/react/components/tabs' }],
    examples: [
        {
            id: 'horizontal',
            title: 'Horizontal',
            description:
                'Use this to switch between views of the same content. Tabs takes items. Each item has a label and the content of its panel. The first tab is selected at the start. The panels show below the list.',
            Component: Horizontal,
            source: horizontalSource,
        },
        {
            id: 'vertical',
            title: 'Vertical',
            description:
                'Set orientation="vertical". The list shows to the left of the panels. A disabled tab shows the disabled button style, and the user cannot select it.',
            Component: Vertical,
            source: verticalSource,
        },
        {
            id: 'appearances',
            title: 'Appearances',
            description:
                'Use outline, the default, for tabs. Flat and raised are also available. The selected tab shows the pressed state. An item without content shows no panel.',
            Component: Appearances,
            source: appearancesSource,
        },
    ],
    notes: [
        <>
            For a marketing feature tour, use <Link to="/components/ui/feature-tabs">FeatureTabs</Link>. To go to
            another page, use links.
        </>,
        'Keep tab labels to text and icons. Do not put links or buttons in a tab.',
    ],
    props: [
        {
            component: 'Tabs',
            rows: [
                {
                    name: 'items',
                    type: '{ value: string; label: ReactNode; icon?: ReactNode; content?: ReactNode; disabled?: boolean }[]',
                    description:
                        'One entry for each tab. content fills the panel of the tab. An item without content shows no panel. Required.',
                },
                {
                    name: 'defaultValue',
                    type: 'string',
                    defaultValue: 'The value of the first item',
                    description: 'The tab that is selected at the start.',
                },
                { name: 'aria-label', type: 'string', description: 'The accessible name of the tab list.' },
                {
                    name: 'appearance',
                    type: "'flat' | 'raised' | 'outline'",
                    defaultValue: "'outline'",
                    description: 'Sets the look of the tab list. It matches the ButtonGroup appearance.',
                },
                {
                    name: 'size',
                    type: "'sm' | 'md' | 'lg'",
                    defaultValue: "'md'",
                    description: 'Sets the height, padding, and text size of the tabs.',
                },
                {
                    name: '...props',
                    type: 'Base UI Tabs.Root props',
                    description: 'All other props, such as orientation, value, and onValueChange.',
                },
            ],
        },
    ],
}
