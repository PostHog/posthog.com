import React from 'react'
import { Snippet } from 'components/UI/Snippet'
import Link from 'components/Link'
import type { ComponentDoc } from '../../types'
import { HoverSurfaceGuide } from '../../ChoiceGuide'
import WithoutArrow from './WithoutArrow'
import withoutArrowSource from '!!../../rawSourceLoader!./WithoutArrow.tsx?raw'
import Delay from './Delay'
import delaySource from '!!../../rawSourceLoader!./Delay.tsx?raw'
import ShortValues from './ShortValues'
import shortValuesSource from '!!../../rawSourceLoader!./ShortValues.tsx?raw'
import Sides from './Sides'
import sidesSource from '!!../../rawSourceLoader!./Sides.tsx?raw'

export const doc: ComponentDoc = {
    slug: 'tooltip',
    importPath: 'components/UI/Tooltip',
    importNames: ['Tooltip'],
    sourcePath: 'src/components/UI/Tooltip',
    baseUi: [{ label: 'Base UI Tooltip', url: 'https://base-ui.com/react/components/tooltip' }],
    examples: [
        {
            id: 'short-values',
            title: 'On short values',
            description:
                'Use a tooltip to show the full form of a short value, such as an exact number or a full date. Tooltip takes content, and its child is the trigger. Give the trigger tabIndex={0}, so that keyboard users can open the tooltip. For a button, use the tooltip prop of Button.',
            Component: ShortValues,
            source: shortValuesSource,
        },
        {
            id: 'sides',
            title: 'Sides',
            description:
                'Keep the default top side. Pass side when the tooltip covers nearby content. The arrow moves to point at the trigger.',
            Component: Sides,
            source: sidesSource,
        },
        {
            id: 'delay',
            title: 'Open delay',
            description: 'A tooltip opens at once. Pass delay to wait first.',
            Component: Delay,
            source: delaySource,
        },
        {
            id: 'withoutarrow',
            title: 'Without an arrow',
            description: 'Set showArrow to false for a plain tooltip box.',
            Component: WithoutArrow,
            source: withoutArrowSource,
        },
    ],
    notes: [
        <HoverSurfaceGuide key="guide" />,
        'Touch users cannot hover, so never put the only copy of important information in a tooltip.',
        <>
            A <Link to="/components/ui/button">Button</Link> has a <Snippet.Inline>{'tooltip'}</Snippet.Inline> prop
            that does the same. Use that prop on buttons, and use Tooltip for other elements.
        </>,
        <>
            Do not put links or buttons in a tooltip. Use a <Link to="/components/ui/popover">Popover</Link>.
        </>,
        <>
            Wrap nearby tooltips in <Snippet.Inline>{'Tooltip.Provider'}</Snippet.Inline>, so the next one opens at
            once.
        </>,
    ],
    props: [
        {
            component: 'Tooltip',
            rows: [
                {
                    name: 'content',
                    type: 'ReactNode',
                    description: 'The text of the tooltip. With no content, Tooltip renders only its child. Required.',
                },
                {
                    name: 'children',
                    type: 'ReactNode',
                    description:
                        'The trigger. An element or a component that forwards its ref is the trigger itself. Tooltip wraps other children in a span. Required.',
                },
                {
                    name: 'delay',
                    type: 'number',
                    defaultValue: '0',
                    description: 'How long to wait before the tooltip opens on hover, in milliseconds.',
                },
                {
                    name: 'open / defaultOpen',
                    type: 'boolean',
                    description: 'The controlled or initial open state.',
                },
                {
                    name: 'onOpenChange',
                    type: '(open: boolean, eventDetails) => void',
                    description: 'Runs when the tooltip opens or closes.',
                },
                { name: 'disabled', type: 'boolean', description: 'Stops the tooltip from opening.' },
                {
                    name: 'side',
                    type: "'top' | 'right' | 'bottom' | 'left'",
                    defaultValue: "'top'",
                    description: 'The side of the trigger where the tooltip shows.',
                },
                {
                    name: 'sideOffset',
                    type: 'number',
                    defaultValue: '8, or 4 with no arrow',
                    description: 'The gap between the trigger and the tooltip, in pixels.',
                },
                {
                    name: 'showArrow',
                    type: 'boolean',
                    defaultValue: 'true',
                    description: 'Shows the arrow that points to the trigger.',
                },
                {
                    name: 'container',
                    type: 'HTMLElement | ShadowRoot | RefObject | null',
                    description: 'The element that the tooltip renders into. The default is the document body.',
                },
                {
                    name: '...props',
                    type: 'Base UI Tooltip.Popup and Positioner props',
                    description: 'All other props, such as align and className.',
                },
            ],
        },
    ],
}
