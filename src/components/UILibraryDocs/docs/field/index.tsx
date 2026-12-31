import React from 'react'
import { Snippet } from 'components/UI/Snippet'
import Link from 'components/Link'
import type { ComponentDoc } from '../../types'
import AppearanceStates from './AppearanceStates'
import appearanceStatesSource from '!!../../rawSourceLoader!./AppearanceStates.tsx?raw'
import Basic from './Basic'
import basicSource from '!!../../rawSourceLoader!./Basic.tsx?raw'
import StandaloneInput from './StandaloneInput'
import standaloneInputSource from '!!../../rawSourceLoader!./StandaloneInput.tsx?raw'

import Validate from './Validate'
import validateSource from '!!../../rawSourceLoader!./Validate.tsx?raw'

import Sizes from './Sizes'
import sizesSource from '!!../../rawSourceLoader!./Sizes.tsx?raw'

export const doc: ComponentDoc = {
    slug: 'field',
    importPath: 'components/UI/Field',
    importNames: ['Field'],
    imports: [{ path: 'components/UI/Input', names: ['Input'] }],
    sourcePath: 'src/components/UI/Field',
    baseUi: [
        { label: 'Base UI Field', url: 'https://base-ui.com/react/components/field' },
        { label: 'Base UI Input', url: 'https://base-ui.com/react/components/input' },
    ],
    examples: [
        {
            id: 'basic',
            title: 'Basic',
            description:
                'Field takes a label, a description, and an error, and connects them to the control in it. Use Field.Control for a single line of text, such as a name or an email.',
            Component: Basic,
            source: basicSource,
        },
        {
            id: 'input',
            title: 'Input without a field',
            description:
                'Import Input from components/UI/Input when there is no visible label. It has the same style as Field.Control. Give it an aria-label.',
            Component: StandaloneInput,
            source: standaloneInputSource,
        },
        {
            id: 'validate',
            title: 'Validate a value',
            description:
                'Set validate to check the value with your own rule. Return an error message, or null when the value is valid. The input shows the message as its error. Here, the check runs when you leave the input.',
            Component: Validate,
            source: validateSource,
        },
        {
            id: 'sizes',
            title: 'Sizes',
            description:
                'Use md by default, and match the size of the buttons beside the field. Use lg only for a single hero field, such as a newsletter sign-up. sm, md, and lg are 26, 36, and 44 pixels high.',
            Component: Sizes,
            source: sizesSource,
        },
        {
            id: 'states',
            title: 'States',
            description:
                'Use inset by default. Use line for light or inline editing, such as renaming in place, filters, and quick settings. Use one appearance per form. Set error or disabled on Field for the other states.',
            Component: AppearanceStates,
            source: appearanceStatesSource,
        },
    ],
    props: [
        {
            component: 'Field',
            rows: [
                { name: 'label', type: 'ReactNode', description: 'The label above the control.' },
                { name: 'description', type: 'ReactNode', description: 'Help text below the control.' },
                {
                    name: 'error',
                    type: 'ReactNode',
                    description:
                        'An error message. Also marks the field as invalid. Without it, the field shows the browser message when validation fails.',
                },
                {
                    name: 'validate',
                    type: '(value, formValues) => string | string[] | null',
                    description:
                        'Returns an error message, or null when the value is valid. It can be async, but an async check does not stop a submit.',
                },
                { name: 'children', type: 'ReactNode', description: 'The control, such as Field.Control.' },
                {
                    name: '...props',
                    type: 'Base UI Field.Root props',
                    description:
                        'All other props, such as name, disabled, and validationMode. These are Base UI props.',
                },
            ],
        },
        {
            component: 'Field.Control',
            rows: [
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
                        'Sets the field shape. Keep inset for forms. Use line for light or inline editing, such as renaming in place, filters, and quick settings.',
                },
            ],
        },
        {
            component: 'Input',
            rows: [
                {
                    name: 'label, description, error',
                    type: 'ReactNode',
                    description: 'Put the input in a Field with this text.',
                },
                {
                    name: 'validate',
                    type: '(value, formValues) => string | string[] | null',
                    description:
                        'Returns an error message, or null when the value is valid. It can be async, but an async check does not stop a submit.',
                },
                {
                    name: 'prefix',
                    type: 'ReactNode',
                    description: 'Text or an icon before the value, inside the input.',
                },
                {
                    name: 'suffix',
                    type: 'ReactNode',
                    description: 'Text, an icon, or a button after the value, inside the input.',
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
                        'Sets the field shape. Keep inset for forms. Use line for light or inline editing, such as renaming in place, filters, and quick settings.',
                },
                { name: 'name', type: 'string', description: 'The key of the value in a submitted form.' },
                { name: 'required', type: 'boolean', description: 'Makes a value necessary to submit the form.' },
                { name: 'disabled', type: 'boolean', description: 'Blocks the input.' },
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
    notes: [
        <>
            A field outside a <Link to="/components/ui/form">Form</Link> validates when the user leaves it. A field in a
            form validates on submit. Set <Snippet.Inline>{'validationMode'}</Snippet.Inline> to change this.
        </>,
        <>
            Without <Snippet.Inline>{'error'}</Snippet.Inline>, Field shows the browser message when validation fails.
        </>,
        <>
            For a search box, use <Link to="/components/ui/search-input">SearchInput</Link>.
        </>,
    ],
}
