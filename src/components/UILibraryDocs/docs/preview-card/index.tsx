import React from 'react'
import { Snippet } from 'components/UI/Snippet'
import type { ComponentDoc } from '../../types'
import { HoverSurfaceGuide } from '../../ChoiceGuide'
import Delay from './Delay'
import delaySource from '!!../../rawSourceLoader!./Delay.tsx?raw'
import LinkPreviews from './LinkPreviews'
import linkPreviewsSource from '!!../../rawSourceLoader!./LinkPreviews.tsx?raw'

export const doc: ComponentDoc = {
    slug: 'preview-card',
    importPath: 'components/UI/PreviewCard',
    importNames: ['PreviewCard'],
    sourcePath: 'src/components/UI/PreviewCard',
    baseUi: [{ label: 'Base UI Preview Card', url: 'https://base-ui.com/react/components/preview-card' }],
    examples: [
        {
            id: 'link-previews',
            title: 'Link previews',
            description:
                'Use a preview card to preview a linked page. Hover a link to see its card. PreviewCard takes to for the link, content for the card, and the link text as children.',
            Component: LinkPreviews,
            source: linkPreviewsSource,
        },
        {
            id: 'delay',
            title: 'Open delay',
            description:
                'The card opens immediately by default. Set delay to make the hover last longer before it opens. This demo uses 200 ms.',
            Component: Delay,
            source: delaySource,
        },
    ],
    notes: [
        <HoverSurfaceGuide key="guide" />,
        'Touch screens cannot hover, so do not put information in the card that the linked page does not have.',
        <>
            Set <Snippet.Inline>{'to'}</Snippet.Inline> for the link. An internal path, such as{' '}
            <Snippet.Inline>{'/pricing'}</Snippet.Inline>, renders a Gatsby Link. Other URLs render a plain link.
        </>,
    ],
    props: [
        {
            component: 'PreviewCard',
            rows: [
                { name: 'content', type: 'ReactNode', description: 'The content of the card. Required.' },
                { name: 'children', type: 'ReactNode', description: 'The link text.' },
                {
                    name: 'to',
                    type: 'string',
                    description: 'The link target. An internal path renders a Gatsby Link.',
                },
                {
                    name: 'newWindow',
                    type: 'boolean',
                    description: 'Opens an internal link in a new window of the site.',
                },
                {
                    name: 'appearance',
                    type: "'link' | 'none'",
                    defaultValue: "'link'",
                    description: 'link styles the trigger as a text link. none adds no styles.',
                },
                {
                    name: 'side',
                    type: "'top' | 'bottom' | 'left' | 'right' | 'inline-start' | 'inline-end'",
                    defaultValue: "'bottom'",
                    description: 'The side of the link that the card opens on.',
                },
                {
                    name: 'align',
                    type: "'start' | 'center' | 'end'",
                    defaultValue: "'center'",
                    description: 'Aligns the card with the link.',
                },
                { name: 'popupClassName', type: 'string', description: 'Classes for the card, such as a width.' },
                {
                    name: 'delay',
                    type: 'number',
                    defaultValue: '0',
                    description: 'The wait before the card opens, in milliseconds.',
                },
                {
                    name: 'closeDelay',
                    type: 'number',
                    defaultValue: '0',
                    description: 'The wait before the card closes, in milliseconds.',
                },
                {
                    name: '...props',
                    type: 'Base UI Preview Card trigger props',
                    description: 'All other props, such as className, go to the link.',
                },
            ],
        },
    ],
}
