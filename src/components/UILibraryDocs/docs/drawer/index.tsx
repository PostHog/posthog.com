import React from 'react'
import Link from 'components/Link'
import type { ComponentDoc } from '../../types'
import NonModal from './NonModal'
import nonModalSource from '!!../../rawSourceLoader!./NonModal.tsx?raw'
import Bottom from './Bottom'
import bottomSource from '!!../../rawSourceLoader!./Bottom.tsx?raw'
import SidePanel from './SidePanel'
import sidePanelSource from '!!../../rawSourceLoader!./SidePanel.tsx?raw'

export const doc: ComponentDoc = {
    slug: 'drawer',
    importPath: 'components/UI/Drawer',
    importNames: ['Drawer'],
    sourcePath: 'src/components/UI/Drawer',
    baseUi: [{ label: 'Base UI Drawer', url: 'https://base-ui.com/react/components/drawer' }],
    examples: [
        {
            id: 'bottom',
            title: 'Bottom drawer',
            description:
                'Drawer takes a trigger, a title, a description, and a footer. Use a bottom drawer for a secondary task on narrow screens. It opens from the bottom edge by default and shows a grab handle. Swipe down to close it.',
            Component: Bottom,
            source: bottomSource,
        },
        {
            id: 'side-panel',
            title: 'Side panel',
            description:
                'Use a side panel for details on wide screens. Set swipeDirection="right" to open it from the right edge.',
            Component: SidePanel,
            source: sidePanelSource,
        },
        {
            id: 'nonmodal',
            title: 'Non-modal reference panel',
            description:
                'Use this for reference content that the user reads while they work on the page. Set modal={false} to remove the backdrop. Add disablePointerDismissal so page clicks do not close it.',
            Component: NonModal,
            source: nonModalSource,
        },
    ],
    notes: [
        <>
            Use a drawer for a secondary task that keeps the page in view. For a focused task that interrupts the page,
            use <Link to="/components/ui/dialog">Dialog</Link>.
        </>,
        'Users close a drawer by swiping it toward its edge. Mouse users drag the header.',
    ],
    props: [
        {
            component: 'Drawer',
            rows: [
                { name: 'title', type: 'ReactNode', description: 'The title in the header. Required.' },
                {
                    name: 'trigger',
                    type: 'ReactElement',
                    description: 'The element that opens the drawer, usually a Button.',
                },
                { name: 'description', type: 'ReactNode', description: 'Text at the top of the body.' },
                {
                    name: 'footer',
                    type: 'ReactNode',
                    description: 'The actions below the body, such as Drawer.Close buttons.',
                },
                { name: 'className', type: 'string', description: 'Classes for the popup, such as a width.' },
                { name: 'children', type: 'ReactNode', description: 'The content of the body.' },
                {
                    name: 'modal',
                    type: "boolean | 'trap-focus'",
                    defaultValue: 'true',
                    description:
                        "Controls modal behavior. false and 'trap-focus' remove the backdrop and allow outside interaction. 'trap-focus' keeps focus in the drawer.",
                },
                {
                    name: '...props',
                    type: 'Base UI Drawer.Root props',
                    description: 'All other props, such as swipeDirection and onOpenChange. These are Base UI props.',
                },
            ],
        },
    ],
}
