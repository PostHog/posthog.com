import React from 'react'
import { Snippet } from 'components/UI/Snippet'
import Link from 'components/Link'
import type { ComponentDoc } from '../../types'
import Basic from './Basic'
import basicSource from '!!../../rawSourceLoader!./Basic.tsx?raw'
import Variants from './Variants'
import variantsSource from '!!../../rawSourceLoader!./Variants.tsx?raw'
import States from './States'
import statesSource from '!!../../rawSourceLoader!./States.tsx?raw'

export const doc: ComponentDoc = {
    slug: 'split-button',
    importPath: 'components/UI/SplitButton',
    importNames: ['SplitButton'],
    sourcePath: 'src/components/UI/SplitButton',
    apiNote: 'SplitButton composes ButtonGroup, Button, and Menu.',
    baseUi: [{ label: 'Base UI Menu', url: 'https://base-ui.com/react/components/menu' }],
    examples: [
        {
            id: 'basic',
            title: 'Save with related actions',
            description:
                'Use this when the main action has a few close alternatives, such as Export CSV with other formats. The button props go to the main button, and items fills the menu.',
            Component: Basic,
            source: basicSource,
        },
        {
            id: 'variants',
            title: 'Every variant and size',
            description:
                'Each row shows sm, md, and lg from left to right. The row labels give the default use of each look. Each raised segment lifts on its own.',
            Component: Variants,
            source: variantsSource,
        },
        {
            id: 'states',
            title: 'States',
            description:
                'Set disabled to block the main button and the menu. Set loading to block only the main button. The menu stays usable.',
            Component: States,
            source: statesSource,
        },
    ],
    notes: [
        <>
            When no action is the usual choice, use a <Link to="/components/ui/menu">Menu</Link>. For the appearance,
            variant, and size rules, see <Link to="/components/ui/button">Button</Link>.
        </>,
        <>
            Set <Snippet.Inline>{'appearance'}</Snippet.Inline>, <Snippet.Inline>{'variant'}</Snippet.Inline>, and{' '}
            <Snippet.Inline>{'size'}</Snippet.Inline> on SplitButton. They apply to the main button and the menu
            trigger.
        </>,
        <>
            When a page has several split buttons, give each one a specific{' '}
            <Snippet.Inline>{'menuLabel'}</Snippet.Inline>.
        </>,
    ],
    props: [
        {
            component: 'SplitButton',
            rows: [
                {
                    name: 'items',
                    type: 'readonly MenuEntry[]',
                    description: (
                        <>
                            The menu entries. For the entry fields, see the items row of{' '}
                            <Link to="/components/ui/menu">Menu</Link>. Required.
                        </>
                    ),
                },
                {
                    name: 'menuLabel',
                    type: 'string',
                    defaultValue: "'More actions'",
                    description: 'The accessible name of the menu trigger.',
                },
                {
                    name: 'appearance',
                    type: "'flat' | 'raised' | 'outline'",
                    defaultValue: "'raised'",
                    description:
                        'The shape: flat, raised 3D, or outlined. Applies to the main button and the menu trigger.',
                },
                {
                    name: 'variant',
                    type: "'primary' | 'secondary' | 'danger'",
                    defaultValue: "'secondary'",
                    description:
                        'The meaning and color: brand orange, neutral, or destructive red. Applies to the main button and the menu trigger.',
                },
                {
                    name: 'size',
                    type: "'sm' | 'md' | 'lg'",
                    defaultValue: "'md'",
                    description: 'Sets the size of the main button and the menu trigger.',
                },
                {
                    name: 'disabled',
                    type: 'boolean',
                    defaultValue: 'false',
                    description: 'Blocks the main button and the menu.',
                },
                {
                    name: 'open / defaultOpen',
                    type: 'boolean',
                    description: 'The controlled or initial open state of the menu.',
                },
                {
                    name: 'onOpenChange',
                    type: '(open: boolean, eventDetails) => void',
                    description: 'Runs when the menu opens or closes.',
                },
                { name: 'className', type: 'string', description: 'Classes for the joined button group.' },
                {
                    name: '...props',
                    type: 'ButtonProps',
                    description: 'All other props, such as onClick, icon, and loading, go to the main button.',
                },
            ],
        },
    ],
}
