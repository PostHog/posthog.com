import React from 'react'
import { Snippet } from 'components/UI/Snippet'
import type { ComponentDoc } from '../../types'
import Examples from './Examples'
import examplesSource from '!!../../rawSourceLoader!./Examples.tsx?raw'

export const doc: ComponentDoc = {
    slug: 'kbd',
    importPath: 'components/UI/Kbd',
    importNames: ['Kbd'],
    sourcePath: 'src/components/UI/Kbd',
    apiNote: 'These are site components. Kbd takes kbd element props. Kbd.Shortcut takes span element props.',
    examples: [
        {
            id: 'examples',
            title: 'Examples',
            description:
                'Use this to show a key or a shortcut in text. Use md by default and sm in dense UI. A shortcut shows the key names of the platform of the user. Hold a key on your keyboard to see its keycap go down.',
            Component: Examples,
            source: examplesSource,
        },
    ],
    notes: [
        'Keycaps show keys. They do not run commands, so register the shortcut yourself.',
        <>
            <Snippet.Inline>{'Kbd.Shortcut'}</Snippet.Inline> finds the platform of the user. Set{' '}
            <Snippet.Inline>{'platform'}</Snippet.Inline> only to show the keys of one platform to all users.
        </>,
    ],
    props: [
        {
            component: 'Kbd',
            rows: [
                { name: 'children', type: 'ReactNode', description: 'The key label.' },
                {
                    name: 'size',
                    type: "'sm' | 'md'",
                    defaultValue: "'md'",
                    description: 'The keycap height and text size.',
                },
                {
                    name: 'pressKey',
                    type: 'string | false',
                    defaultValue: 'the key that the label names',
                    description:
                        'The KeyboardEvent.key value that shows the keycap as pressed while the user holds that key. Pass false to turn the effect off.',
                },
            ],
        },
        {
            component: 'Kbd.Shortcut',
            rows: [
                { name: 'keys', type: 'readonly string[]', description: 'The keys in display order. Required.' },
                {
                    name: 'platform',
                    type: "'mac' | 'other'",
                    defaultValue: 'the platform of the user',
                    description: 'Shows the keys of one platform to all users. The server render uses Mac symbols.',
                },
                { name: 'size', type: "'sm' | 'md'", defaultValue: "'md'", description: 'The size of each keycap.' },
                {
                    name: 'pressEffect',
                    type: 'boolean',
                    defaultValue: 'true',
                    description: 'Shows each keycap as pressed while the user holds its key.',
                },
            ],
        },
    ],
}
