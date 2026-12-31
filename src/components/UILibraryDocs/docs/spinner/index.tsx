import React from 'react'
import { Snippet } from 'components/UI/Snippet'
import Link from 'components/Link'
import type { ComponentDoc } from '../../types'
import Examples from './Examples'
import examplesSource from '!!../../rawSourceLoader!./Examples.tsx?raw'

export const doc: ComponentDoc = {
    slug: 'spinner',
    importPath: 'components/UI/Spinner',
    importNames: ['Spinner'],
    sourcePath: 'src/components/UI/Spinner',
    examples: [
        {
            id: 'examples',
            title: 'Sizes, label, and color',
            description:
                'Use md (the default) in most places and sm in dense UI, such as next to small text. Set showLabel to show the label beside the spinner. The spinner takes the current text color.',
            Component: Examples,
            source: examplesSource,
        },
    ],
    notes: [
        <>
            Set <Snippet.Inline>{'label'}</Snippet.Inline> to say what is loading.
        </>,
        <>
            For a button action, use the button&apos;s <Snippet.Inline>{'loading'}</Snippet.Inline> prop. For content
            that loads, use <Link to="/components/ui/skeleton">Skeleton</Link>.
        </>,
    ],
    props: [
        {
            component: 'Spinner',
            rows: [
                {
                    name: 'size',
                    type: "'sm' | 'md' | 'lg'",
                    defaultValue: "'md'",
                    description: 'The spinner diameter.',
                },
                {
                    name: 'label',
                    type: 'string',
                    defaultValue: "'Loading'",
                    description: 'The accessible status label.',
                },
                {
                    name: 'showLabel',
                    type: 'boolean',
                    defaultValue: 'false',
                    description: 'Shows the status label beside the spinner.',
                },
                { name: 'className', type: 'string', description: 'Classes for the spinner.' },
            ],
        },
    ],
}
