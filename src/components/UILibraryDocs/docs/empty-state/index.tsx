import React from 'react'
import { Snippet } from 'components/UI/Snippet'
import type { ComponentDoc } from '../../types'
import NoResults from './NoResults'
import noResultsSource from '!!../../rawSourceLoader!./NoResults.tsx?raw'
import FirstRun from './FirstRun'
import firstRunSource from '!!../../rawSourceLoader!./FirstRun.tsx?raw'
import Small from './Small'
import smallSource from '!!../../rawSourceLoader!./Small.tsx?raw'

export const doc: ComponentDoc = {
    slug: 'empty-state',
    importPath: 'components/UI/EmptyState',
    importNames: ['EmptyState'],
    sourcePath: 'src/components/UI/EmptyState',
    apiNote: <>EmptyState is a site component. It also accepts the standard HTML props of a div.</>,
    examples: [
        {
            id: 'noresults',
            title: 'No search results',
            description:
                'Use this when a search or filter returns no items. Give a reset action that clears the filters.',
            Component: NoResults,
            source: noResultsSource,
        },
        {
            id: 'firstrun',
            title: 'First run',
            description: 'Use this before the user creates the first item. Give one primary action that creates it.',
            Component: FirstRun,
            source: firstRunSource,
        },
        {
            id: 'small',
            title: 'Small size',
            description:
                'Use md (the default) in most places. Use sm in dense UI or a small region, such as a card or a panel.',
            Component: Small,
            source: smallSource,
        },
    ],
    notes: [
        <>
            Say why the area is empty and what the user can do next. Put the first step or a way to recover in{' '}
            <Snippet.Inline>{'children'}</Snippet.Inline>.
        </>,
        'The icon is decorative. Put the information in the title and description.',
    ],
    props: [
        {
            component: 'EmptyState',
            rows: [
                { name: 'icon', type: 'ReactNode', description: 'An icon above the title.' },
                { name: 'title', type: 'ReactNode', description: 'The title.' },
                { name: 'description', type: 'ReactNode', description: 'Text below the title.' },
                { name: 'children', type: 'ReactNode', description: 'The actions, such as a button.' },
                {
                    name: 'size',
                    type: "'sm' | 'md'",
                    defaultValue: "'md'",
                    description: 'Sets the spacing and text size.',
                },
                {
                    name: 'outlined',
                    type: 'boolean',
                    defaultValue: 'false',
                    description: 'Renders the empty state inside Section.Root.',
                },
            ],
        },
    ],
}
