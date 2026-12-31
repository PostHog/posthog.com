import React from 'react'
import { Snippet } from 'components/UI/Snippet'
import type { ComponentDoc } from '../../types'
import { InputChoiceGuide } from '../../ChoiceGuide'
import Basic from './Basic'
import basicSource from '!!../../rawSourceLoader!./Basic.tsx?raw'
import Controlled from './Controlled'
import controlledSource from '!!../../rawSourceLoader!./Controlled.tsx?raw'
import Disabled from './Disabled'
import disabledSource from '!!../../rawSourceLoader!./Disabled.tsx?raw'

export const doc: ComponentDoc = {
    slug: 'switch',
    importPath: 'components/UI/Switch',
    importNames: ['Switch'],
    sourcePath: 'src/components/UI/Switch',
    baseUi: [{ label: 'Base UI Switch', url: 'https://base-ui.com/react/components/switch' }],
    examples: [
        {
            id: 'basic',
            title: 'Basic',
            description:
                'Use this for a setting that applies at once. Pass label to show text beside the switch. When the switch is on, the track is orange.',
            Component: Basic,
            source: basicSource,
        },
        {
            id: 'controlled',
            title: 'Controlled',
            description: 'Pass checked and onCheckedChange to keep the state in your component.',
            Component: Controlled,
            source: controlledSource,
        },
        {
            id: 'disabled',
            title: 'Disabled',
            description: 'A disabled switch has 50% opacity, and its label text is muted.',
            Component: Disabled,
            source: disabledSource,
        },
    ],
    notes: [
        <InputChoiceGuide key="guide" />,
        <>
            Pass <Snippet.Inline>{'label'}</Snippet.Inline> to <Snippet.Inline>{'Switch'}</Snippet.Inline>, so a click
            on the text toggles it.
        </>,
    ],
    props: [
        {
            component: 'Switch',
            rows: [
                {
                    name: 'label',
                    type: 'ReactNode',
                    description:
                        'Text beside the switch. Switch wraps the control and the text in a label element, so a click on the text toggles it.',
                },
                {
                    name: 'description',
                    type: 'ReactNode',
                    description: 'Help text below the label. It shows only when label is set.',
                },
                {
                    name: 'name',
                    type: 'string',
                    description:
                        'The name of the value in a form. Form gives the value to onFormSubmit under this name.',
                },
                { name: 'required', type: 'boolean', description: 'Makes the on state necessary to submit the form.' },
                { name: 'disabled', type: 'boolean', description: 'Blocks the switch.' },
                { name: 'value', type: 'string', description: 'The value that a form gets when the switch is on.' },
                {
                    name: 'checked',
                    type: 'boolean',
                    description: 'The state, when your component keeps it. Use it with onCheckedChange.',
                },
                {
                    name: 'defaultChecked',
                    type: 'boolean',
                    defaultValue: 'false',
                    description: 'The state at the start, when the control keeps its own state.',
                },
                {
                    name: 'onCheckedChange',
                    type: '(checked: boolean, eventDetails) => void',
                    description: 'Runs when the user turns the switch on or off.',
                },
            ],
        },
    ],
}
