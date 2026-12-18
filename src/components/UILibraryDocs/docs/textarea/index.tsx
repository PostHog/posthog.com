import React from 'react'
import { Snippet } from 'components/UI/Snippet'
import Link from 'components/Link'
import type { ComponentDoc } from '../../types'
import AppearanceStates from './AppearanceStates'
import appearanceStatesSource from '!!../../rawSourceLoader!./AppearanceStates.tsx?raw'
import AutoExpand from './AutoExpand'
import autoExpandSource from '!!../../rawSourceLoader!./AutoExpand.tsx?raw'
import Basic from './Basic'
import basicSource from '!!../../rawSourceLoader!./Basic.tsx?raw'

import Sizes from './Sizes'
import sizesSource from '!!../../rawSourceLoader!./Sizes.tsx?raw'

export const doc: ComponentDoc = {
    slug: 'textarea',
    importPath: 'components/UI/Textarea',
    importNames: ['Textarea'],
    sourcePath: 'src/components/UI/Textarea',
    baseUi: [{ label: 'Base UI Input', url: 'https://base-ui.com/react/components/input' }],
    examples: [
        {
            id: 'basic',
            title: 'Basic',
            description:
                'Use this for text longer than one line, such as a message. Pass label and description, and Textarea adds its field. The user can drag it taller.',
            Component: Basic,
            source: basicSource,
        },
        {
            id: 'auto-expand',
            title: 'Grow with the content',
            description: 'Set autoExpand to grow the box as the user types, up to 320px. Then it scrolls.',
            Component: AutoExpand,
            source: autoExpandSource,
        },
        {
            id: 'sizes',
            title: 'Sizes',
            description:
                'Match the size of the fields and buttons beside it. sm, md, and lg set the text size and padding to match fields of the same size.',
            Component: Sizes,
            source: sizesSource,
        },
        {
            id: 'states',
            title: 'States',
            description:
                'Use inset by default and line for light or inline editing, with one appearance per form. Pass error to show a message and the invalid style. Hover and focus the fields to see those states.',
            Component: AppearanceStates,
            source: appearanceStatesSource,
        },
    ],
    notes: [
        <>
            Textarea has no parts. With <Snippet.Inline>{'label'}</Snippet.Inline>,{' '}
            <Snippet.Inline>{'description'}</Snippet.Inline>, or <Snippet.Inline>{'error'}</Snippet.Inline>, it adds its
            own <Link to="/components/ui/field">Field</Link>. For a custom field layout, omit them and put Textarea in{' '}
            <Snippet.Inline>{'Field.Root'}</Snippet.Inline>.
        </>,
        <>
            <Snippet.Inline>{'autoExpand'}</Snippet.Inline> grows the box with its content up to a maximum height.
            Browsers without <Snippet.Inline>{'field-sizing'}</Snippet.Inline> support keep a fixed height and scroll.
        </>,
    ],
    props: [
        {
            component: 'Textarea',
            rows: [
                { name: 'label', type: 'ReactNode', description: 'The label above the box.' },
                { name: 'description', type: 'ReactNode', description: 'Help text below the box.' },
                {
                    name: 'error',
                    type: 'ReactNode',
                    description: 'An error message below the box. It also sets the invalid style.',
                },
                {
                    name: 'validate',
                    type: '(value, formValues) => string | string[] | null',
                    description:
                        'Returns an error message, or null when the value is valid. It can be async, but an async check does not stop a submit.',
                },
                {
                    name: 'size',
                    type: "'sm' | 'md' | 'lg'",
                    defaultValue: "'md'",
                    description: 'Sets the text size, padding, and control height.',
                },
                {
                    name: 'appearance',
                    type: "'inset' | 'line'",
                    defaultValue: "'inset'",
                    description:
                        'Sets the field shape. Use line for light or inline editing, such as renaming in place, filters, and quick settings.',
                },
                {
                    name: 'autoExpand',
                    type: 'boolean',
                    defaultValue: 'false',
                    description: 'Grows the box with its content, up to 320px. The user cannot resize it.',
                },
                {
                    name: 'rows',
                    type: 'number',
                    defaultValue: '3',
                    description: 'The number of visible lines. An autoExpand box ignores it.',
                },
                { name: 'name', type: 'string', description: 'The key of the value in a submitted form.' },
                { name: 'required', type: 'boolean', description: 'Makes a value necessary to submit the form.' },
                { name: 'disabled', type: 'boolean', description: 'Blocks the box.' },
                {
                    name: 'value',
                    type: 'string',
                    description: 'The text. Use it with onValueChange to control the text.',
                },
                { name: 'defaultValue', type: 'string', description: 'The initial text.' },
                {
                    name: 'onValueChange',
                    type: '(value: string, eventDetails) => void',
                    description: 'Runs when the text changes. It gets the new text.',
                },
            ],
        },
    ],
}
