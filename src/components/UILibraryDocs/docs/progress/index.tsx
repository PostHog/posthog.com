import type { ComponentDoc, DocProp } from '../../types'
import Determinate from './Determinate'
import determinateSource from '!!../../rawSourceLoader!./Determinate.tsx?raw'
import FormatValue from './FormatValue'
import formatValueSource from '!!../../rawSourceLoader!./FormatValue.tsx?raw'
import Indeterminate from './Indeterminate'
import indeterminateSource from '!!../../rawSourceLoader!./Indeterminate.tsx?raw'
import QuotaMeter from './QuotaMeter'
import quotaMeterSource from '!!../../rawSourceLoader!./QuotaMeter.tsx?raw'
import Tones from './Tones'
import tonesSource from '!!../../rawSourceLoader!./Tones.tsx?raw'

const colorRow: DocProp = {
    name: 'color',
    type: "'gray' | 'brand' | 'blue' | 'cobalt' | 'coral' | 'corn-blue' | 'green' | 'lemon' | 'lime' | 'purple' | 'tangerine' | 'teal' | 'violet' | 'yellow' | 'neutral' | 'info' | 'success' | 'warning' | 'error'",
    defaultValue: "'gray'",
    description: 'Sets the indicator color. Accepts a color name or a status name.',
}

const labelRows: DocProp[] = [
    { name: 'label', type: 'ReactNode', description: 'A visible label above the bar.' },
    {
        name: 'showValue',
        type: 'boolean',
        defaultValue: 'true with a label',
        description: 'Shows the value as a percentage beside the label.',
    },
    {
        name: 'formatValue',
        type: '(formattedValue, value) => ReactNode',
        description:
            'Replaces the value text, for example with "3 of 8 steps". It gets the value as text and as a number. In an indeterminate Progress, both are null.',
    },
    colorRow,
    { name: 'indicatorClassName', type: 'string', description: 'Classes for the indicator.' },
]

export const doc: ComponentDoc = {
    slug: 'progress',
    importPath: 'components/UI/Progress',
    importNames: ['Progress'],
    imports: [{ path: 'components/UI/Meter', names: ['Meter'] }],
    sourcePath: 'src/components/UI/Progress',
    sourcePaths: ['src/components/UI/Meter'],
    baseUi: [
        { label: 'Base UI Progress', url: 'https://base-ui.com/react/components/progress' },
        { label: 'Base UI Meter', url: 'https://base-ui.com/react/components/meter' },
    ],
    examples: [
        {
            id: 'determinate',
            title: 'Determinate',
            description:
                'Use this for a task that runs and has a known end, such as an export. Pass a value from 0 to 100. A progress bar with a label shows the value as a percentage. Set showValue to change that.',
            Component: Determinate,
            source: determinateSource,
        },
        {
            id: 'indeterminate',
            title: 'Indeterminate',
            description:
                'Use this when you cannot know how long the task takes. Leave out value. The bar shows a moving shimmer.',
            Component: Indeterminate,
            source: indeterminateSource,
        },
        {
            id: 'colors',
            title: 'Colors',
            description:
                'Use the default gray in most places. Colors have no fixed meaning, so pick another one only to match the page. The shimmer uses the same color.',
            Component: Tones,
            source: tonesSource,
        },
        {
            id: 'meter',
            title: 'Meter thresholds',
            description:
                'Use Meter for an amount that does not run, such as quota use. This demo changes the color above 80% and above 95%.',
            Component: QuotaMeter,
            source: quotaMeterSource,
        },
        {
            id: 'format-value',
            title: 'Custom value text',
            description:
                'Set formatValue when a count tells the user more than a percentage, such as steps or seats. The function returns the text that shows beside the label. Progress and Meter take the same prop.',
            Component: FormatValue,
            source: formatValueSource,
        },
    ],
    notes: ['Use Progress for a task that is running. Use Meter for a fixed amount, such as quota use or storage.'],
    props: [
        {
            component: 'Progress',
            rows: [
                {
                    name: 'value',
                    type: 'number | null',
                    defaultValue: 'null',
                    description: 'The progress, from min to max. With null, the bar is indeterminate.',
                },
                ...labelRows,
            ],
        },
        {
            component: 'Meter',
            rows: [
                { name: 'value', type: 'number', description: 'The amount, from min to max. Required.' },
                ...labelRows,
            ],
        },
    ],
}
