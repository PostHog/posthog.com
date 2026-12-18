import React from 'react'
import { Snippet } from 'components/UI/Snippet'
import type { ComponentDoc } from '../../types'
import Basic from './Basic'
import basicSource from '!!../../rawSourceLoader!./Basic.tsx?raw'
import Collapsed from './Collapsed'
import collapsedSource from '!!../../rawSourceLoader!./Collapsed.tsx?raw'
import LongLabels from './LongLabels'
import longLabelsSource from '!!../../rawSourceLoader!./LongLabels.tsx?raw'

export const doc: ComponentDoc = {
    slug: 'breadcrumbs',
    importPath: 'components/UI/Breadcrumbs',
    importNames: ['Breadcrumbs'],
    sourcePath: 'src/components/UI/Breadcrumbs',
    apiNote: 'Breadcrumbs is a site component. Its collapsed trail uses the library Menu component.',
    examples: [
        {
            id: 'basic',
            title: 'Basic',
            description:
                'Use this on a deep page, such as a docs or handbook page, to show where it sits. Give each parent page a label and a to. The last item is the current page.',
            Component: Basic,
            source: basicSource,
        },
        {
            id: 'collapsed',
            title: 'Collapsed middle',
            description:
                'Set maxItems to put the middle items in a menu. Open the ellipsis menu to reach the hidden parent pages.',
            Component: Collapsed,
            source: collapsedSource,
        },
        {
            id: 'long-labels',
            title: 'Long labels',
            description: 'In a narrow container, labels truncate with an ellipsis. This one is 384px wide.',
            Component: LongLabels,
            source: longLabelsSource,
        },
    ],
    notes: [
        'Breadcrumbs shows the last item as the current page, not a link.',
        <>
            <Snippet.Inline>{'maxItems'}</Snippet.Inline> puts the middle items in a menu.
        </>,
    ],
    props: [
        {
            component: 'Breadcrumbs',
            rows: [
                {
                    name: 'items',
                    type: 'readonly (string | { label: ReactNode; to?: string })[]',
                    description:
                        'The trail, in order. Required. An item is a string, or a label with a to. The last item is the current page and is not a link.',
                },
                {
                    name: 'maxItems',
                    type: 'number',
                    description: 'Limits visible items, including the menu trigger. The minimum is 3.',
                },
                {
                    name: 'aria-label',
                    type: 'string',
                    defaultValue: "'Breadcrumb'",
                    description: 'Names the navigation region.',
                },
                { name: 'className', type: 'string', description: 'Adds classes to the navigation element.' },
            ],
        },
    ],
}
