import React from 'react'
import Link from 'components/Link'
import type { ComponentDoc } from '../../types'
import Surfaces from './Surfaces'
import surfacesSource from '!!../../rawSourceLoader!./Surfaces.tsx?raw'

export const doc: ComponentDoc = {
    slug: 'menubar',
    importPath: 'components/UI/Menubar',
    importNames: ['Menubar'],
    imports: [{ path: 'components/UI/Menu', names: ['Menu'] }],
    sourcePath: 'src/components/UI/Menubar',
    baseUi: [{ label: 'Base UI Menubar', url: 'https://base-ui.com/react/components/menubar' }],
    examples: [
        {
            id: 'surfaces',
            title: 'Surfaces',
            description:
                'Menubar takes one Menubar.Menu for each menu, with a label and Menu items as children. Use raised on the window background, plain inside a card so there is no box in a box, and outlined in a Section or other flat region.',
            Component: Surfaces,
            source: surfacesSource,
        },
    ],
    notes: [
        <>
            Use Menubar for app-style command menus. For site navigation, use{' '}
            <Link to="/components/ui/navigation-menu">NavigationMenu</Link>.
        </>,
    ],
    props: [
        {
            component: 'Menubar',
            rows: [
                {
                    name: 'appearance',
                    type: "'plain' | 'outlined' | 'raised'",
                    defaultValue: "'raised'",
                    description: 'Sets the bar surface. Raised adds a translucent fill and a shadow.',
                },
            ],
        },
        {
            component: 'Menubar.Menu',
            rows: [
                { name: 'label', type: 'ReactNode', description: 'The text of the menu trigger. Required.' },
                { name: 'disabled', type: 'boolean', description: 'Blocks the menu.' },
                { name: 'children', type: 'ReactNode', description: 'The Menu items.' },
                {
                    name: '...props',
                    type: 'Base UI Menu.Popup and Menu.Positioner props',
                    description: 'All other props, such as align and className, go to the menu popup.',
                },
            ],
        },
    ],
}
