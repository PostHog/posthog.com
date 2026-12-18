import React from 'react'
import { Snippet } from 'components/UI/Snippet'
import Link from 'components/Link'
import type { ComponentDoc } from '../../types'
import OverContent from './OverContent'
import overContentSource from '!!../../rawSourceLoader!./OverContent.tsx?raw'
import Sizes from './Sizes'
import sizesSource from '!!../../rawSourceLoader!./Sizes.tsx?raw'

const sizeType = "'sm' | 'md' | 'lg'"

export const doc: ComponentDoc = {
    slug: 'floating-button',
    importPath: 'components/UI/FloatingButton',
    importNames: ['FloatingButton', 'FloatingButtonGroup'],
    sourcePath: 'src/components/UI/FloatingButton',
    baseUi: [{ label: 'Base UI Button', url: 'https://base-ui.com/react/components/button' }],
    examples: [
        {
            id: 'over-content',
            title: 'Over content',
            description:
                'Use this only over images, video, or a canvas. The content behind the glass shows through. FloatingButtonGroup puts several buttons in one glass pill.',
            Component: OverContent,
            source: overContentSource,
        },
        {
            id: 'sizes',
            title: 'Sizes and states',
            description:
                'Use md by default and sm in dense UI, such as a zoom group. The demo also shows an icon button with a tooltip, and the disabled and loading states.',
            Component: Sizes,
            source: sizesSource,
        },
    ],
    notes: [
        <>
            On a normal surface, use <Link to="/components/ui/button">Button</Link>.
        </>,
        <>
            A <Snippet.Inline>{'FloatingButton'}</Snippet.Inline> with an icon and no text is a circle. Give it an{' '}
            <Snippet.Inline>{'aria-label'}</Snippet.Inline>.
        </>,
    ],
    props: [
        {
            component: 'FloatingButton',
            rows: [
                {
                    name: 'size',
                    type: sizeType,
                    defaultValue: "'md'",
                    description: 'Height and text size: 32, 40, or 48 pixels.',
                },
                {
                    name: 'icon',
                    type: 'ReactNode',
                    description: 'An icon next to the text. With no text, the button is a circle.',
                },
                {
                    name: 'aria-label',
                    type: 'string',
                    description: 'The accessible name. A button with no text must have one.',
                },
                {
                    name: 'iconPosition',
                    type: "'start' | 'end'",
                    defaultValue: "'start'",
                    description: 'Puts the icon before or after the text.',
                },
                { name: 'iconEnd', type: 'ReactNode', description: 'A second icon after the text.' },
                {
                    name: 'loading',
                    type: 'boolean',
                    defaultValue: 'false',
                    description: 'Shows a spinner and disables the button. It stays focusable.',
                },
                {
                    name: 'to',
                    type: 'string',
                    description: 'A site path or a full URL. The button renders a link.',
                },
                {
                    name: 'newWindow',
                    type: 'boolean',
                    description: 'Opens an external link in a new tab, and a site path in a new window.',
                },
                {
                    name: 'tooltip',
                    type: 'ReactNode',
                    description: 'Text for a tooltip. Pass true to show the aria-label.',
                },
            ],
        },
        {
            component: 'FloatingButtonGroup',
            rows: [
                {
                    name: 'size',
                    type: sizeType,
                    defaultValue: "'md'",
                    description: 'Sets the size of every button in the group.',
                },
            ],
        },
    ],
}
