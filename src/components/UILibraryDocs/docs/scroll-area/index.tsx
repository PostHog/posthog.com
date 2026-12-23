import React from 'react'
import { Snippet } from 'components/UI/Snippet'
import type { ComponentDoc } from '../../types'
import EdgeFades from './EdgeFades'
import edgeFadesSource from '!!../../rawSourceLoader!./EdgeFades.tsx?raw'
import Horizontal from './Horizontal'
import horizontalSource from '!!../../rawSourceLoader!./Horizontal.tsx?raw'
import Vertical from './Vertical'
import verticalSource from '!!../../rawSourceLoader!./Vertical.tsx?raw'

export const doc: ComponentDoc = {
    slug: 'scroll-area',
    importPath: 'components/UI/ScrollArea',
    importNames: ['ScrollArea'],
    sourcePath: 'src/components/UI/ScrollArea',
    baseUi: [{ label: 'Base UI Scroll Area', url: 'https://base-ui.com/react/components/scroll-area' }],
    examples: [
        {
            id: 'vertical',
            title: 'Vertical',
            description:
                'Use this for long content in a region with a fixed height, such as a list in a card or a sidebar. Move the pointer onto the area or scroll it to show the scrollbar.',
            Component: Vertical,
            source: verticalSource,
        },
        {
            id: 'horizontal',
            title: 'Horizontal',
            description:
                'Set orientation="horizontal". Give the content w-max, so that it grows to the width of its items.',
            Component: Horizontal,
            source: horizontalSource,
        },
        {
            id: 'edgefades',
            title: 'Edge fades',
            description:
                'Use edge fades when the scrollbar is hidden and users may not see that the content scrolls. Set edgeFades. An edge fades only while content continues past it.',
            Component: EdgeFades,
            source: edgeFadesSource,
        },
    ],
    notes: [
        <>
            Give <Snippet.Inline>{'ScrollArea'}</Snippet.Inline> a fixed height, such as{' '}
            <Snippet.Inline>{'h-40'}</Snippet.Inline>. A max height alone does not make it scroll.
        </>,
        <>
            Set <Snippet.Inline>{'orientation'}</Snippet.Inline> to the directions that scroll. Each direction gets a
            scrollbar.
        </>,
        <>
            Scrolling passes on to the page at the edges of the area, and when the content fits. Add{' '}
            <Snippet.Inline>{'overscroll-contain'}</Snippet.Inline> to{' '}
            <Snippet.Inline>{'viewportClassName'}</Snippet.Inline> only in an overlay, such as a dialog or a drawer,
            where the page behind must not scroll.
        </>,
    ],
    props: [
        {
            component: 'ScrollArea',
            rows: [
                {
                    name: 'orientation',
                    type: "'vertical' | 'horizontal' | 'both'",
                    defaultValue: "'vertical'",
                    description: 'The directions that show a scrollbar.',
                },
                {
                    name: 'edgeFades',
                    type: 'boolean',
                    defaultValue: 'false',
                    description: 'Fades the content at each edge that has more content.',
                },
                {
                    name: 'aria-label',
                    type: 'string',
                    description: 'The name of the scroll region. It goes to the viewport.',
                },
                { name: 'viewportClassName', type: 'string', description: 'Classes for the viewport.' },
            ],
        },
    ],
}
