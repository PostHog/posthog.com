import React from 'react'
import { Snippet } from 'components/UI/Snippet'
import type { ComponentDoc } from '../../types'
import { StatusChoiceGuide } from '../../ChoiceGuide'
import Tones from './Tones'
import ContentOnly from './ContentOnly'
import contentOnlySource from '!!../../rawSourceLoader!./ContentOnly.tsx?raw'
import tonesSource from '!!../../rawSourceLoader!./Tones.tsx?raw'
import WithAction from './WithAction'
import withActionSource from '!!../../rawSourceLoader!./WithAction.tsx?raw'
import Dismissible from './Dismissible'
import dismissibleSource from '!!../../rawSourceLoader!./Dismissible.tsx?raw'

const colorType = "ColorName | 'neutral' | 'info' | 'success' | 'warning' | 'error' | 'brand'"

export const doc: ComponentDoc = {
    slug: 'banner',
    importPath: 'components/UI/Banner',
    importNames: ['Banner'],
    sourcePath: 'src/components/UI/Banner',
    apiNote: 'Banner is a site component.',
    examples: [
        {
            id: 'tones',
            title: 'Statuses',
            description:
                'Use a status alias (info, success, warning, error, or neutral) when the message has a status. It sets the color and the icon. Use a brand color for a message with no status, such as an announcement.',
            Component: Tones,
            source: tonesSource,
        },
        {
            id: 'content-only',
            title: 'Without a title',
            description: 'Use a banner without a title for a short notice of one line. The icon is optional.',
            Component: ContentOnly,
            source: contentOnlySource,
        },
        {
            id: 'withaction',
            title: 'With an action',
            description:
                'Use a small button for the action, and give it to for navigation. The action moves below the body in narrow containers.',
            Component: WithAction,
            source: withActionSource,
        },
        {
            id: 'dismissible',
            title: 'Dismissible notice',
            description:
                'Use a close button when the user does not need the notice again, such as an announcement. The banner hides itself. Set dismissKey to keep it hidden on later visits.',
            Component: Dismissible,
            source: dismissibleSource,
        },
    ],
    notes: [
        <StatusChoiceGuide key="guide" />,
        'Say the meaning in words, because the icon and the color are decorative.',
        <>
            A banner with <Snippet.Inline>{'onDismiss'}</Snippet.Inline> or{' '}
            <Snippet.Inline>{'dismissKey'}</Snippet.Inline> has a close button and hides itself.{' '}
            <Snippet.Inline>{'dismissKey'}</Snippet.Inline> also saves the dismissal in the browser, so use a new key
            for each new notice.
        </>,
        'A banner is not announced to screen readers. If it appears after a user action, also announce it in a live region.',
    ],
    props: [
        {
            component: 'Banner',
            rows: [
                {
                    name: 'color',
                    type: colorType,
                    defaultValue: "'neutral'",
                    description:
                        'A brand color, or a status alias for one. Sets the title strip tint, title color, and icon.',
                },
                { name: 'title', type: 'ReactNode', description: 'The title, in a tinted header.' },
                {
                    name: 'icon',
                    type: 'ReactNode | false',
                    defaultValue: 'status icon',
                    description: 'Replaces the status icon. Set false to show no icon.',
                },
                { name: 'action', type: 'ReactNode', description: 'Buttons or links for the next step.' },
                {
                    name: 'onDismiss',
                    type: '() => void',
                    description: 'Adds a close button. Called after the banner collapses and hides.',
                },
                {
                    name: 'dismissKey',
                    type: 'string',
                    description: 'Adds a close button and saves the dismissal in the browser under this key.',
                },
                { name: 'children', type: 'ReactNode', description: 'The message.' },
            ],
        },
    ],
}
