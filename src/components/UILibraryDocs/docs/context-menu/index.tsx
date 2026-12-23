import React from 'react'
import Link from 'components/Link'
import type { ComponentDoc } from '../../types'
import Basic from './Basic'
import basicSource from '!!../../rawSourceLoader!./Basic.tsx?raw'

export const doc: ComponentDoc = {
    slug: 'context-menu',
    importPath: 'components/UI/ContextMenu',
    importNames: ['ContextMenu'],
    sourcePath: 'src/components/UI/ContextMenu',
    baseUi: [{ label: 'Base UI Context Menu', url: 'https://base-ui.com/react/components/context-menu' }],
    examples: [
        {
            id: 'basic',
            title: 'Basic context menu',
            description:
                'Right-click the area, or touch and hold it on a touch screen. The menu opens at the pointer. ContextMenu is the area, and items fills the menu.',
            Component: Basic,
            source: basicSource,
        },
    ],
    notes: [
        <>
            A context menu is hidden until the user right-clicks. Make every command in it also available in a visible
            place, such as a <Link to="/components/ui/menu">Menu</Link> or a button.
        </>,
        'Give the trigger area a visible edge, so users can find it.',
    ],
    props: [
        {
            component: 'ContextMenu',
            rows: [
                {
                    name: 'items',
                    type: 'readonly MenuEntry[]',
                    description: (
                        <>
                            The menu entries. For the entry fields, see the items row of{' '}
                            <Link to="/components/ui/menu">Menu</Link>. An entry with checked and onCheckedChange is a
                            checkbox item. Required.
                        </>
                    ),
                },
                {
                    name: 'children',
                    type: 'ReactNode',
                    description: 'The content of the area that the user right-clicks.',
                },
            ],
        },
    ],
}
