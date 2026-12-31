import React from 'react'
import { Snippet } from 'components/UI/Snippet'
import Link from 'components/Link'
import type { ComponentDoc } from '../../types'
import Basic from './Basic'
import basicSource from '!!../../rawSourceLoader!./Basic.tsx?raw'
import Disabled from './Disabled'
import disabledSource from '!!../../rawSourceLoader!./Disabled.tsx?raw'
import FormatValue from './FormatValue'
import formatValueSource from '!!../../rawSourceLoader!./FormatValue.tsx?raw'
import Range from './Range'
import rangeSource from '!!../../rawSourceLoader!./Range.tsx?raw'
import Step from './Step'
import stepSource from '!!../../rawSourceLoader!./Step.tsx?raw'

export const doc: ComponentDoc = {
    slug: 'slider',
    importPath: 'components/UI/Slider',
    importNames: ['Slider'],
    sourcePath: 'src/components/UI/Slider',
    baseUi: [{ label: 'Base UI Slider', url: 'https://base-ui.com/react/components/slider' }],
    examples: [
        {
            id: 'basic',
            title: 'Label and value',
            description:
                'Use this for a value in a range, where the position matters more than the exact number. Pass label to name the slider. The value shows beside the label, and its digits roll when it changes.',
            Component: Basic,
            source: basicSource,
        },
        {
            id: 'step',
            title: 'Step and maximum',
            description: 'Set max and step. This slider moves in steps of 50, from 0 to 5,000.',
            Component: Step,
            source: stepSource,
        },
        {
            id: 'range',
            title: 'Range',
            description:
                'Use a range for a minimum and a maximum. Pass an array of two values. Slider adds one thumb for each value. Pass thumbLabels to name each thumb.',
            Component: Range,
            source: rangeSource,
        },
        {
            id: 'format-value',
            title: 'Custom value text',
            description:
                'Set formatValue when the number needs a unit or more words, such as "40% of sessions". The function returns the text that shows beside the label. This text replaces the digits that roll.',
            Component: FormatValue,
            source: formatValueSource,
        },
        {
            id: 'disabled',
            title: 'Disabled',
            description: 'Set disabled. The track and the thumb get 50% opacity.',
            Component: Disabled,
            source: disabledSource,
        },
    ],
    notes: [
        <>
            Set <Snippet.Inline>{'label'}</Snippet.Inline> to name the slider. When the slider has no visible label, set{' '}
            <Snippet.Inline>{'aria-label'}</Snippet.Inline>. In a range slider, set{' '}
            <Snippet.Inline>{'thumbLabels'}</Snippet.Inline> to name each thumb.
        </>,
        <>
            When the exact number matters, show the value or use a{' '}
            <Link to="/components/ui/number-field">NumberField</Link>.
        </>,
    ],
    props: [
        {
            component: 'Slider',
            rows: [
                { name: 'label', type: 'ReactNode', description: 'A visible label above the track.' },
                {
                    name: 'showValue',
                    type: 'boolean',
                    defaultValue: 'true with a label',
                    description: 'Shows the value beside the label.',
                },
                {
                    name: 'formatValue',
                    type: '(formattedValues: readonly string[], values: readonly number[]) => ReactNode',
                    description:
                        'Replaces the value text, for example with "40% of sessions". It gets one entry for each thumb, as text and as a number.',
                },
                {
                    name: 'thumbLabels',
                    type: 'readonly string[]',
                    description: 'The accessible name of each thumb, in order. Use it for a range.',
                },
                {
                    name: 'aria-label',
                    type: 'string',
                    description: 'The accessible name of each thumb that has no entry in thumbLabels.',
                },
                {
                    name: 'name',
                    type: 'string',
                    description:
                        'The name of the value in a form. Form gives the value to onFormSubmit under this name.',
                },
                { name: 'disabled', type: 'boolean', description: 'Blocks the slider.' },
                {
                    name: 'value',
                    type: 'number | readonly number[]',
                    description:
                        'The value, or one value for each thumb. Use it with onValueChange to control the slider.',
                },
                {
                    name: 'defaultValue',
                    type: 'number | readonly number[]',
                    description: 'The initial value, or one value for each thumb.',
                },
                {
                    name: 'onValueChange',
                    type: '(value: number | number[], eventDetails) => void',
                    description: 'Runs when the user moves a thumb. It gets the new value.',
                },
                {
                    name: '...props',
                    type: 'Base UI Slider.Root props',
                    description: 'All other props, such as min, max, step, and orientation.',
                },
            ],
        },
    ],
}
