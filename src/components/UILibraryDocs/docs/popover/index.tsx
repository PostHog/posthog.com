import React from 'react'
import { Snippet } from 'components/UI/Snippet'
import Link from 'components/Link'
import type { ComponentDoc } from '../../types'
import { HoverSurfaceGuide } from '../../ChoiceGuide'
import Basic from './Basic'
import basicSource from '!!../../rawSourceLoader!./Basic.tsx?raw'
import OpenOnHover from './OpenOnHover'
import openOnHoverSource from '!!../../rawSourceLoader!./OpenOnHover.tsx?raw'
import WithClose from './WithClose'
import withCloseSource from '!!../../rawSourceLoader!./WithClose.tsx?raw'

export const doc: ComponentDoc = {
    slug: 'popover',
    importPath: 'components/UI/Popover',
    importNames: ['Popover'],
    sourcePath: 'src/components/UI/Popover',
    baseUi: [{ label: 'Base UI Popover', url: 'https://base-ui.com/react/components/popover' }],
    examples: [
        {
            id: 'basic',
            title: 'Basic popover',
            description:
                'Use a popover for content that the user interacts with next to a trigger. Click the trigger to open it. Popover takes trigger, title, and description. Set the width with className.',
            Component: Basic,
            source: basicSource,
        },
        {
            id: 'with-close',
            title: 'With a close button',
            description:
                'Put more content in children. Popover.Close closes the popover. Popover takes positioner props, such as align="start", and arrow={false} removes the arrow.',
            Component: WithClose,
            source: withCloseSource,
        },
        {
            id: 'open-on-hover',
            title: 'Open on hover',
            description:
                'Set openOnHover for a hover card that shows details about a name or an object. A click still opens the popover. delay and closeDelay set the wait before it opens and closes, in milliseconds.',
            Component: OpenOnHover,
            source: openOnHoverSource,
        },
    ],
    notes: [
        <HoverSurfaceGuide key="guide" />,
        <>
            For a task that needs full focus, use <Link to="/components/ui/dialog">Dialog</Link>.
        </>,
        <>
            Do not set <Snippet.Inline>{'overflow'}</Snippet.Inline> in <Snippet.Inline>{'className'}</Snippet.Inline>,
            because it clips the arrow. Scroll an element inside the popover.
        </>,
    ],
    props: [
        {
            component: 'Popover',
            rows: [
                {
                    name: 'trigger',
                    type: 'ReactElement',
                    description: 'The element that opens the popover, usually a Button. Required.',
                },
                {
                    name: 'title',
                    type: 'ReactNode',
                    description: 'The heading of the popover. Required, unless you pass aria-label.',
                },
                { name: 'description', type: 'ReactNode', description: 'The text below the title.' },
                { name: 'children', type: 'ReactNode', description: 'More content, below the description.' },
                {
                    name: 'arrow',
                    type: 'boolean',
                    defaultValue: 'true',
                    description: 'Shows the arrow that points to the trigger.',
                },
                {
                    name: 'open / defaultOpen / onOpenChange / modal',
                    type: 'Base UI Popover root props',
                    description: 'Control the open state and the modal behavior.',
                },
                {
                    name: 'openOnHover',
                    type: 'boolean',
                    defaultValue: 'false',
                    description: 'Opens the popover when the pointer is on the trigger. A click still opens it.',
                },
                {
                    name: 'delay',
                    type: 'number',
                    defaultValue: '300',
                    description: 'With openOnHover: the wait before the popover opens, in milliseconds.',
                },
                {
                    name: 'closeDelay',
                    type: 'number',
                    defaultValue: '0',
                    description:
                        'With openOnHover: the wait before the popover closes after the pointer leaves, in milliseconds.',
                },
                {
                    name: 'sideOffset',
                    type: 'number',
                    defaultValue: '8',
                    description: 'The gap between the trigger and the popup, in pixels.',
                },
                {
                    name: 'container',
                    type: 'HTMLElement | ShadowRoot | RefObject | null',
                    description: 'The element that the popup renders into. The default is the document body.',
                },
                {
                    name: '...props',
                    type: 'Base UI Popover popup and positioner props',
                    description: 'All other props, such as className, side, and align, go to the popup.',
                },
            ],
        },
    ],
}
