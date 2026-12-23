import React from 'react'
import type { ComponentDoc } from '../../types'
import { InputChoiceGuide } from '../../ChoiceGuide'
import AppearanceStates from './AppearanceStates'
import appearanceStatesSource from '!!../../rawSourceLoader!./AppearanceStates.tsx?raw'
import Basic from './Basic'
import basicSource from '!!../../rawSourceLoader!./Basic.tsx?raw'
import OptionGroups from './OptionGroups'
import optionGroupsSource from '!!../../rawSourceLoader!./OptionGroups.tsx?raw'
import Sizes from './Sizes'
import sizesSource from '!!../../rawSourceLoader!./Sizes.tsx?raw'

export const doc: ComponentDoc = {
    slug: 'select',
    importPath: 'components/UI/Select',
    importNames: ['Select'],
    sourcePath: 'src/components/UI/Select',
    baseUi: [{ label: 'Base UI Select', url: 'https://base-ui.com/react/components/select' }],
    examples: [
        {
            id: 'basic',
            title: 'Basic',
            description:
                'Use this to select one value from a list. Select takes options, each with a value and a label. The trigger shows the label of the value.',
            Component: Basic,
            source: basicSource,
        },
        {
            id: 'groups',
            title: 'Groups, separators, and disabled options',
            description:
                "Use groups when the list has sets of related options. Give an entry a label and its own options to make a group. Put 'separator' between entries to draw a line. A disabled option stays in the list, but the user cannot select it.",
            Component: OptionGroups,
            source: optionGroupsSource,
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
                'Use inset by default and line for light or inline editing, with one appearance per form. Set error to show a message and the invalid state. Hover and focus the fields to see those states.',
            Component: AppearanceStates,
            source: appearanceStatesSource,
        },
    ],
    notes: [<InputChoiceGuide key="guide" />],
    props: [
        {
            component: 'Select',
            rows: [
                {
                    name: 'options',
                    type: "readonly (Value | { value: Value; label: ReactNode; disabled?: boolean } | { label: ReactNode; options: [...] } | 'separator')[]",
                    description:
                        "The options. A plain value is the value and the label. An entry with a label and options is a group. 'separator' draws a line between entries. Required.",
                },
                { name: 'placeholder', type: 'ReactNode', description: 'The trigger text when no value is selected.' },
                { name: 'label', type: 'ReactNode', description: 'A visible label above the trigger.' },
                { name: 'description', type: 'ReactNode', description: 'Help text below the trigger.' },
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
                    name: 'size',
                    type: "'sm' | 'md' | 'lg'",
                    defaultValue: "'md'",
                    description: 'Sets the trigger height, the chevron, and the item text size in the list.',
                },
                {
                    name: 'appearance',
                    type: "'inset' | 'line'",
                    defaultValue: "'inset'",
                    description: 'Sets the trigger shape. Keep inset for forms. Use line for light or inline editing.',
                },
                {
                    name: 'aria-label',
                    type: 'string',
                    description: 'The accessible name of the trigger. Set it when there is no label.',
                },
                { name: 'className', type: 'string', description: 'Classes for the trigger, such as a width.' },
                { name: 'name', type: 'string', description: 'The key of the value in a submitted form.' },
                { name: 'required', type: 'boolean', description: 'Makes a value necessary to submit the form.' },
                { name: 'disabled', type: 'boolean', description: 'Blocks the trigger.' },
                {
                    name: 'value',
                    type: 'Value | null',
                    description: 'The selected value. Use it with onValueChange to control the selection.',
                },
                { name: 'defaultValue', type: 'Value | null', description: 'The initial selected value.' },
                {
                    name: 'onValueChange',
                    type: '(value: Value | null, eventDetails) => void',
                    description: 'Runs when the selection changes. It gets the new value.',
                },
                {
                    name: '...props',
                    type: 'Base UI Select.Root props',
                    description: 'All other props, such as open, onOpenChange, and readOnly.',
                },
            ],
        },
    ],
}
