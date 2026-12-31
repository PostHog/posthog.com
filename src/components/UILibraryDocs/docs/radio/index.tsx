import React from 'react'
import { Snippet } from 'components/UI/Snippet'
import type { ComponentDoc } from '../../types'
import { InputChoiceGuide } from '../../ChoiceGuide'
import Basic from './Basic'
import basicSource from '!!../../rawSourceLoader!./Basic.tsx?raw'
import Controlled from './Controlled'
import controlledSource from '!!../../rawSourceLoader!./Controlled.tsx?raw'
import Description from './Description'
import descriptionSource from '!!../../rawSourceLoader!./Description.tsx?raw'
import Disabled from './Disabled'
import disabledSource from '!!../../rawSourceLoader!./Disabled.tsx?raw'

export const doc: ComponentDoc = {
    slug: 'radio',
    importPath: 'components/UI/Radio',
    importNames: ['Radio', 'RadioGroup'],
    sourcePath: 'src/components/UI/Radio',
    baseUi: [
        { label: 'Base UI Radio', url: 'https://base-ui.com/react/components/radio' },
        { label: 'Base UI Radio Group', url: 'https://base-ui.com/react/components/radio-group' },
    ],
    examples: [
        {
            id: 'basic',
            title: 'Radio group',
            description:
                'Use this when the user must select one of a few options. RadioGroup takes options and a label.',
            Component: Basic,
            source: basicSource,
        },
        {
            id: 'description',
            title: 'Description',
            description:
                'Add a description when a label alone does not tell the user what the option does. The text shows below the label. Radio takes the same prop.',
            Component: Description,
            source: descriptionSource,
        },
        {
            id: 'controlled',
            title: 'Controlled',
            description: 'Pass value and onValueChange to RadioGroup to keep the value in your component.',
            Component: Controlled,
            source: controlledSource,
        },
        {
            id: 'disabled',
            title: 'Disabled',
            description:
                'Set disabled on an option to disable it, or on RadioGroup to disable all options. The label text of a disabled radio is muted.',
            Component: Disabled,
            source: disabledSource,
        },
    ],
    notes: [
        <InputChoiceGuide key="guide" />,
        <>
            Name the group with <Snippet.Inline>{'label'}</Snippet.Inline>,{' '}
            <Snippet.Inline>{'aria-label'}</Snippet.Inline>, or <Snippet.Inline>{'aria-labelledby'}</Snippet.Inline>.
            Each option needs a label. You can also put a <Snippet.Inline>{'Radio'}</Snippet.Inline> with a{' '}
            <Snippet.Inline>{'label'}</Snippet.Inline> in the group for each value, in place of{' '}
            <Snippet.Inline>{'options'}</Snippet.Inline>.
        </>,
    ],
    props: [
        {
            component: 'RadioGroup',
            rows: [
                {
                    name: 'options',
                    type: 'readonly (string | { value: string; label: ReactNode; description?: ReactNode; disabled?: boolean })[]',
                    description:
                        'The options. A string is the value and the label. The description of an option shows below its label. Without options, pass Radio children.',
                },
                {
                    name: 'label',
                    type: 'ReactNode',
                    description: 'A visible label for the group. It is also the accessible name.',
                },
                { name: 'description', type: 'ReactNode', description: 'Help text below the group.' },
                { name: 'error', type: 'ReactNode', description: 'An error message. Also marks the group as invalid.' },
                {
                    name: 'validate',
                    type: '(value, formValues) => string | string[] | null',
                    description:
                        'Returns an error message, or null when the selection is valid. It can be async, but an async check does not stop a submit.',
                },
                { name: 'name', type: 'string', description: 'The key of the value in a submitted form.' },
                { name: 'required', type: 'boolean', description: 'Makes a value necessary to submit the form.' },
                { name: 'disabled', type: 'boolean', description: 'Blocks all radios in the group.' },
                {
                    name: 'value',
                    type: 'string',
                    description: 'The selected value. Use it with onValueChange to control the group.',
                },
                { name: 'defaultValue', type: 'string', description: 'The initial selected value.' },
                {
                    name: 'onValueChange',
                    type: '(value: string, eventDetails) => void',
                    description: 'Runs when the selection changes. It gets the new value.',
                },
            ],
        },
        {
            component: 'Radio',
            rows: [
                { name: 'value', type: 'string', description: 'The value that the group gets. Required.' },
                { name: 'label', type: 'ReactNode', description: 'The text beside the radio.' },
                {
                    name: 'description',
                    type: 'ReactNode',
                    description: 'Help text below the label. It shows only when label is set.',
                },
                { name: 'disabled', type: 'boolean', description: 'Blocks the radio.' },
                { name: 'required', type: 'boolean', description: 'Makes a selection necessary to submit the form.' },
            ],
        },
    ],
}
