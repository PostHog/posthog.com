import React from 'react'
import type { ComponentDoc } from '../../types'
import { InputChoiceGuide } from '../../ChoiceGuide'
import AppearanceStates from './AppearanceStates'
import appearanceStatesSource from '!!../../rawSourceLoader!./AppearanceStates.tsx?raw'
import Basic from './Basic'
import basicSource from '!!../../rawSourceLoader!./Basic.tsx?raw'
import Groups from './Groups'
import groupsSource from '!!../../rawSourceLoader!./Groups.tsx?raw'
import Sizes from './Sizes'
import sizesSource from '!!../../rawSourceLoader!./Sizes.tsx?raw'

const sizeType = "'sm' | 'md' | 'lg'"
const sizeDescription = 'Sets the text size, padding, and control height.'
const appearanceType = "'inset' | 'line'"
const appearanceDescription =
    'Sets the field shape. Keep inset for forms. Use line for light or inline editing, such as renaming in place, filters, and quick settings.'

export const doc: ComponentDoc = {
    slug: 'autocomplete',
    importPath: 'components/UI/Autocomplete',
    importNames: ['Autocomplete'],
    sourcePath: 'src/components/UI/Autocomplete',
    baseUi: [{ label: 'Base UI Autocomplete', url: 'https://base-ui.com/react/components/autocomplete' }],
    examples: [
        {
            id: 'basic',
            title: 'Basic',
            description:
                'Autocomplete takes options, a label, and an icon. The user can type any text. The list shows the options that match. The value does not have to be one of the options.',
            Component: Basic,
            source: basicSource,
        },
        {
            id: 'groups',
            title: 'Groups',
            description:
                'Use groups when the suggestions come from different sections. Give each entry a label and its own options. The label shows above its options.',
            Component: Groups,
            source: groupsSource,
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
                'Use inset by default and line for light or inline editing, with one appearance per form. Hover and focus the fields to see those states.',
            Component: AppearanceStates,
            source: appearanceStatesSource,
        },
    ],
    notes: [
        <InputChoiceGuide key="guide" />,
        'The list opens when the user types or presses an arrow key, not on click.',
    ],
    props: [
        {
            component: 'Autocomplete',
            rows: [
                {
                    name: 'options',
                    type: 'readonly string[] | readonly { label: string; options: readonly string[] }[]',
                    description:
                        'The items in the list. Required. An entry with a label and options is a group. Make all entries groups, or none.',
                },
                { name: 'label', type: 'ReactNode', description: 'The label above the input.' },
                { name: 'description', type: 'ReactNode', description: 'Help text below the input.' },
                { name: 'error', type: 'ReactNode', description: 'An error message. Also marks the input as invalid.' },
                {
                    name: 'validate',
                    type: '(value, formValues) => string | string[] | null',
                    description:
                        'Returns an error message, or null when the text is valid. It can be async, but an async check does not stop a submit.',
                },
                { name: 'placeholder', type: 'string', description: 'Text in the empty input.' },
                {
                    name: 'emptyText',
                    type: 'ReactNode',
                    defaultValue: "'No results'",
                    description: 'Text in the list when no item matches.',
                },
                { name: 'icon', type: 'ReactNode', description: 'An icon before the input.' },
                { name: 'size', type: sizeType, defaultValue: "'md'", description: sizeDescription },
                {
                    name: 'appearance',
                    type: appearanceType,
                    defaultValue: "'inset'",
                    description: appearanceDescription,
                },
                { name: 'value', type: 'string', description: 'Controls the text in the input.' },
                { name: 'defaultValue', type: 'string', description: 'Sets the initial text in the input.' },
                { name: 'onValueChange', type: '(value: string) => void', description: 'Receives the new text.' },
                { name: 'disabled', type: 'boolean', description: 'Blocks the input.' },
                { name: 'required', type: 'boolean', description: 'Makes the user fill in the input.' },
                { name: 'name', type: 'string', description: 'The name of the value in a form.' },
                {
                    name: 'aria-label',
                    type: 'string',
                    description: 'The accessible name of the input. Use it when there is no label.',
                },
                { name: 'className', type: 'string', description: 'Classes for the input group.' },
            ],
        },
    ],
}
