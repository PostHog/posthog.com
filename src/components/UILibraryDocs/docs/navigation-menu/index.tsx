import React from 'react'
import { Snippet } from 'components/UI/Snippet'
import Link from 'components/Link'
import type { ComponentDoc } from '../../types'
import Basic from './Basic'
import basicSource from '!!../../rawSourceLoader!./Basic.tsx?raw'
import Surfaces from './Surfaces'
import surfacesSource from '!!../../rawSourceLoader!./Surfaces.tsx?raw'

export const doc: ComponentDoc = {
    slug: 'navigation-menu',
    importPath: 'components/UI/NavigationMenu',
    importNames: ['NavigationMenu'],
    sourcePath: 'src/components/UI/NavigationMenu',
    baseUi: [{ label: 'Base UI Navigation Menu', url: 'https://base-ui.com/react/components/navigation-menu' }],
    examples: [
        {
            id: 'basic',
            title: 'Site navigation',
            description:
                'Give NavigationMenu a list of items. An item with to is a link. An item with items opens a list of links, and each link can have a description.',
            Component: Basic,
            source: basicSource,
        },
        {
            id: 'surfaces',
            title: 'Surfaces',
            description:
                'Set appearance to the surface. Use raised on the window background, plain inside a card, and outlined in a Section or other flat region.',
            Component: Surfaces,
            source: surfacesSource,
        },
    ],
    notes: [
        <>
            Use NavigationMenu for site navigation. For app commands, use{' '}
            <Link to="/components/ui/menubar">Menubar</Link>.
        </>,
        <>
            Set <Snippet.Inline>{'to'}</Snippet.Inline> on each link item. An internal path renders a Gatsby link, so
            the page does not reload. Other values render a plain link.
        </>,
    ],
    props: [
        {
            component: 'NavigationMenu',
            rows: [
                {
                    name: 'items',
                    type: 'readonly NavigationMenuEntry[]',
                    description:
                        'The entries of the menu. An entry with to is a link. An entry with items opens a list of links. Required.',
                },
                {
                    name: 'appearance',
                    type: "'plain' | 'outlined' | 'raised'",
                    defaultValue: "'raised'",
                    description: 'Sets the menu surface. Raised adds a translucent fill and a shadow.',
                },
                {
                    name: 'orientation',
                    type: "'horizontal' | 'vertical'",
                    defaultValue: "'horizontal'",
                    description: 'The direction of the menu. A vertical menu opens its lists at the side.',
                },
                {
                    name: 'aria-label',
                    type: 'string',
                    description: 'The accessible name of the navigation.',
                },
                {
                    name: '...props',
                    type: 'Base UI Navigation Menu root props',
                    description: 'All other props, such as value, onValueChange, delay, and closeDelay.',
                },
            ],
        },
        {
            component: 'NavigationMenu items entry',
            rows: [
                { name: 'label', type: 'ReactNode', description: 'Shows the link or group label. Required.' },
                { name: 'to', type: 'string', description: 'Sets the link destination. Required for a link.' },
                {
                    name: 'items',
                    type: 'readonly NavigationMenuLinkEntry[]',
                    description: 'Lists the links in the group. Required for a group.',
                },
                {
                    name: 'description',
                    type: 'ReactNode',
                    description: 'Shows help text below a link inside a group.',
                },
                { name: 'newWindow', type: 'boolean', description: 'Opens the linked page in a new site window.' },
            ],
        },
    ],
}
