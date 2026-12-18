import React from 'react'
import { Snippet } from 'components/UI/Snippet'
import Link from 'components/Link'
import type { ComponentDoc } from '../../types'
import AppearanceStates from './AppearanceStates'
import appearanceStatesSource from '!!../../rawSourceLoader!./AppearanceStates.tsx?raw'
import Basic from './Basic'
import basicSource from '!!../../rawSourceLoader!./Basic.tsx?raw'
import Sizes from './Sizes'
import sizesSource from '!!../../rawSourceLoader!./Sizes.tsx?raw'
import Suffix from './Suffix'
import suffixSource from '!!../../rawSourceLoader!./Suffix.tsx?raw'

export const doc: ComponentDoc = {
    slug: 'number-field',
    importPath: 'components/UI/NumberField',
    importNames: ['NumberField'],
    sourcePath: 'src/components/UI/NumberField',
    baseUi: [{ label: 'Base UI Number Field', url: 'https://base-ui.com/react/components/number-field' }],
    examples: [
        {
            id: 'basic',
            title: 'Basic',
            description:
                'Use this for an exact number, such as a count or a limit. NumberField takes label, description, min, and max. The user can drag the label to change the value.',
            Component: Basic,
            source: basicSource,
        },
        {
            id: 'suffix',
            title: 'Suffix',
            description:
                'Set suffix when the number has a unit, such as a percentage or seconds. The unit shows after the number, inside the field.',
            Component: Suffix,
            source: suffixSource,
        },
        {
            id: 'sizes',
            title: 'Sizes',
            description:
                'Match the size of the buttons beside the field, and use lg only for a hero field. sm, md, and lg are 26, 36, and 44 pixels high.',
            Component: Sizes,
            source: sizesSource,
        },
        {
            id: 'states',
            title: 'States',
            description:
                'Use inset by default and line for light or inline editing, with one appearance per form. Set error to show a message and the invalid state. Set disabled to block the field.',
            Component: AppearanceStates,
            source: appearanceStatesSource,
        },
    ],
    notes: [
        <>
            Set <Snippet.Inline>{'label'}</Snippet.Inline> to name the field. When the field has no visible label, set{' '}
            <Snippet.Inline>{'aria-label'}</Snippet.Inline>.
        </>,
        <>
            For a value inside a range, where position matters more than the exact number, use{' '}
            <Link to="/components/ui/slider">Slider</Link>.
        </>,
    ],
    props: [
        {
            component: 'NumberField',
            rows: [
                {
                    name: 'label',
                    type: 'ReactNode',
                    description: 'A visible label. The user can drag it to change the value.',
                },
                { name: 'description', type: 'ReactNode', description: 'Help text below the field.' },
                {
                    name: 'error',
                    type: 'ReactNode',
                    description: 'An error message. Also marks the field as invalid.',
                },
                {
                    name: 'validate',
                    type: '(value, formValues) => string | string[] | null',
                    description:
                        'Returns an error message, or null when the value is valid. It can be async, but an async check does not stop a submit.',
                },
                {
                    name: 'suffix',
                    type: 'ReactNode',
                    description: 'A unit that shows after the number, for example "%".',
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
                    description: 'Sets the field shape. Line shows only a bottom line.',
                },
                {
                    name: 'aria-label',
                    type: 'string',
                    description: 'The accessible name of the input. Set it when there is no label.',
                },
                { name: 'className', type: 'string', description: 'Classes for the group, such as a width.' },
                { name: 'name', type: 'string', description: 'The key of the value in a submitted form.' },
                { name: 'required', type: 'boolean', description: 'Makes a value necessary to submit the form.' },
                { name: 'disabled', type: 'boolean', description: 'Blocks the input and the step buttons.' },
                {
                    name: 'value',
                    type: 'number | null',
                    description: 'The number. Use it with onValueChange to control the number.',
                },
                { name: 'defaultValue', type: 'number', description: 'The initial number.' },
                {
                    name: 'onValueChange',
                    type: '(value: number | null, eventDetails) => void',
                    description: 'Runs when the number changes. It gets null when the input is empty.',
                },
                {
                    name: '...props',
                    type: 'Base UI Number Field root props',
                    description: 'All other props, such as min, max, and step.',
                },
            ],
        },
    ],
}
