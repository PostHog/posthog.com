import React from 'react'
import { Snippet } from 'components/UI/Snippet'
import Link from 'components/Link'
import type { ComponentDoc } from '../../types'
import Basic from './Basic'
import basicSource from '!!../../rawSourceLoader!./Basic.tsx?raw'
import DisabledItem from './DisabledItem'
import disabledItemSource from '!!../../rawSourceLoader!./DisabledItem.tsx?raw'
import Multiple from './Multiple'
import multipleSource from '!!../../rawSourceLoader!./Multiple.tsx?raw'

export const doc: ComponentDoc = {
    slug: 'accordion',
    importPath: 'components/UI/Accordion',
    importNames: ['Accordion'],
    sourcePath: 'src/components/UI/Accordion',
    baseUi: [{ label: 'Base UI Accordion', url: 'https://base-ui.com/react/components/accordion' }],
    examples: [
        {
            id: 'basic',
            title: 'Basic',
            description:
                'Use this for a list of sections, such as an FAQ. Give each Accordion.Item a title, and put the content inside. One item opens at a time by default. defaultValue sets the items that are open at first.',
            Component: Basic,
            source: basicSource,
        },
        {
            id: 'multiple',
            title: 'Multiple open items',
            description:
                'Use multiple when the user compares the content of two or more items. Set multiple on Accordion to let more than one item stay open.',
            Component: Multiple,
            source: multipleSource,
        },
        {
            id: 'disabled-item',
            title: 'Disabled item',
            description: 'Set disabled on an Accordion.Item to stop it from opening. Its trigger text is muted.',
            Component: DisabledItem,
            source: disabledItemSource,
        },
    ],
    notes: [
        <>
            For one region that you show or hide, such as advanced options, use{' '}
            <Link to="/components/ui/collapsible">Collapsible</Link>.
        </>,
        <>
            Each header is an <Snippet.Inline>{'<h3>'}</Snippet.Inline>.
        </>,
    ],
    props: [
        {
            component: 'Accordion',
            rows: [
                {
                    name: 'multiple',
                    type: 'boolean',
                    defaultValue: 'false',
                    description: 'Lets more than one item stay open. This is a Base UI prop.',
                },
                {
                    name: 'defaultValue',
                    type: 'any[]',
                    description: 'The values of the items that are open at first. This is a Base UI prop.',
                },
                { name: 'className', type: 'string', description: 'Classes for the accordion. It is full width.' },
            ],
        },
        {
            component: 'Accordion.Item',
            rows: [
                {
                    name: 'title',
                    type: 'ReactNode',
                    description: 'The trigger text. The item renders its header, trigger, and panel.',
                },
                { name: 'children', type: 'ReactNode', description: 'The content of the panel.' },
                {
                    name: 'value',
                    type: 'any',
                    description: 'Identifies the item in value and defaultValue. This is a Base UI prop.',
                },
                {
                    name: 'disabled',
                    type: 'boolean',
                    defaultValue: 'false',
                    description: 'Stops the item from opening. This is a Base UI prop.',
                },
            ],
        },
    ],
}
