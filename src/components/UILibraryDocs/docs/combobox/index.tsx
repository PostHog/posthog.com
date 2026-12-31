import React from 'react'
import type { ComponentDoc } from '../../types'
import { InputChoiceGuide } from '../../ChoiceGuide'
import AppearanceStates from './AppearanceStates'
import appearanceStatesSource from '!!../../rawSourceLoader!./AppearanceStates.tsx?raw'
import Groups from './Groups'
import groupsSource from '!!../../rawSourceLoader!./Groups.tsx?raw'
import Multiple from './Multiple'
import multipleSource from '!!../../rawSourceLoader!./Multiple.tsx?raw'
import Single from './Single'
import singleSource from '!!../../rawSourceLoader!./Single.tsx?raw'
import Sizes from './Sizes'
import sizesSource from '!!../../rawSourceLoader!./Sizes.tsx?raw'

export const doc: ComponentDoc = {
    slug: 'combobox',
    importPath: 'components/UI/Combobox',
    importNames: ['Combobox'],
    sourcePath: 'src/components/UI/Combobox',
    baseUi: [{ label: 'Base UI Combobox', url: 'https://base-ui.com/react/components/combobox' }],
    examples: [
        {
            id: 'single',
            title: 'Single value',
            description:
                'Combobox takes options. The user types to filter the list. A click on the input opens the list. The clear button removes the value. emptyText shows when no option matches.',
            Component: Single,
            source: singleSource,
        },
        {
            id: 'multiple',
            title: 'Multiple values with chips',
            description:
                'Set multiple when the user picks several values. The selected options show as chips that wrap with the input.',
            Component: Multiple,
            source: multipleSource,
        },
        {
            id: 'groups',
            title: 'Groups',
            description:
                'Use groups when a long list has sets of related options. Give each entry a label and its own options. The label shows above its options.',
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
                'Use inset by default and line for light or inline editing, with one appearance per form. Set error to show a message and mark the input as invalid. Set disabled to disable the label and the input together. Hover and focus the fields to see those states.',
            Component: AppearanceStates,
            source: appearanceStatesSource,
        },
    ],
    notes: [<InputChoiceGuide key="guide" />],
    props: [
        {
            component: 'Combobox',
            rows: [
                {
                    name: 'options',
                    type: 'readonly (string | { value: string; label: string; disabled?: boolean })[] | readonly { label: string; options: [...] }[]',
                    description:
                        'The items in the list. Required. An entry with a label and options is a group. Make all entries groups, or none. The value type comes from the option values, so onValueChange gets that type.',
                },
                { name: 'label', type: 'ReactNode', description: 'The label above the input.' },
                { name: 'description', type: 'ReactNode', description: 'Help text below the input.' },
                { name: 'error', type: 'ReactNode', description: 'An error message. Also marks the input as invalid.' },
                {
                    name: 'validate',
                    type: '(value, formValues) => string | string[] | null',
                    description:
                        'Returns an error message, or null when the selection is valid. It can be async, but an async check does not stop a submit.',
                },
                { name: 'placeholder', type: 'string', description: 'Text in the empty input.' },
                {
                    name: 'emptyText',
                    type: 'ReactNode',
                    defaultValue: "'No results'",
                    description: 'Text in the list when no item matches.',
                },
                {
                    name: 'multiple',
                    type: 'boolean',
                    defaultValue: 'false',
                    description: 'Lets the user select more than one item. The selected items show as chips.',
                },
                {
                    name: 'value, defaultValue',
                    type: 'string | null, or string[] with multiple',
                    description: 'The selected value. Use value with onValueChange to control it.',
                },
                {
                    name: 'onValueChange',
                    type: '(value) => void',
                    description: 'Runs when the selection changes. It gets a value or null, or an array with multiple.',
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
                    description: 'Sets the field shape. Keep inset for forms. Use line for light or inline editing.',
                },
                { name: 'disabled', type: 'boolean', description: 'Blocks the input and the list.' },
                { name: 'required', type: 'boolean', description: 'Makes a value necessary to submit the form.' },
                { name: 'name', type: 'string', description: 'The key of the value in a submitted form.' },
                { name: 'className', type: 'string', description: 'Classes for the input group, such as a width.' },
                {
                    name: 'aria-label',
                    type: 'string',
                    description: 'The accessible name of the input when there is no label.',
                },
            ],
        },
    ],
}
