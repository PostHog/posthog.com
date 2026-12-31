import React from 'react'
import { Snippet } from 'components/UI/Snippet'
import type { ComponentDoc } from '../../types'
import { StatusChoiceGuide } from '../../ChoiceGuide'
import Basic from './Basic'
import basicSource from '!!../../rawSourceLoader!./Basic.tsx?raw'
import WithAction from './WithAction'
import withActionSource from '!!../../rawSourceLoader!./WithAction.tsx?raw'

import Types from './Types'
import typesSource from '!!../../rawSourceLoader!./Types.tsx?raw'

export const doc: ComponentDoc = {
    slug: 'toast',
    importPath: 'components/UI/Toast',
    importNames: ['toast'],
    sourcePath: 'src/components/UI/Toast',
    baseUi: [{ label: 'Base UI Toast', url: 'https://base-ui.com/react/components/toast' }],
    examples: [
        {
            id: 'basic',
            title: 'Basic',
            description: 'Call toast() with a title and a description. Click more than once to stack toasts.',
            Component: Basic,
            source: basicSource,
        },
        {
            id: 'with-action',
            title: 'With an action',
            description:
                'Pass action to toast() to add a button. A click on the button closes the toast, then calls onClick.',
            Component: WithAction,
            source: withActionSource,
        },
        {
            id: 'types',
            title: 'Types',
            description:
                'Use toast.success(), toast.error(), toast.warning(), or toast.info() when the toast reports a result, such as a save that failed. The function sets the icon and its color. toast() shows no icon.',
            Component: Types,
            source: typesSource,
        },
    ],
    notes: [
        <StatusChoiceGuide key="guide" />,
        'Do not put information in a toast that the user must keep, because the toast closes.',
        <>
            The site root already renders the toast stack. Add a toast with <Snippet.Inline>{'toast()'}</Snippet.Inline>
            , in a component or outside React. Do not render another provider.
        </>,
        <>
            Toasts stack in one column at the bottom right, newest at the bottom, and close after 3 seconds. Set{' '}
            <Snippet.Inline>{'timeout: 0'}</Snippet.Inline> for a toast that stays until the user closes it, and use{' '}
            <Snippet.Inline>{'onClose'}</Snippet.Inline> to react to the close.
        </>,
        <>
            <Snippet.Inline>{'toast()'}</Snippet.Inline> returns an id. Call{' '}
            <Snippet.Inline>{'toast.close(id)'}</Snippet.Inline> to close that toast from code. Use{' '}
            <Snippet.Inline>{'toast.promise()'}</Snippet.Inline> to show loading, success, and error states for one
            promise.
        </>,
    ],
    props: [
        {
            component: 'toast(title, options)',
            rows: [
                { name: 'description', type: 'ReactNode', description: 'Text below the title.' },
                {
                    name: 'action',
                    type: '{ label: ReactNode; onClick: () => void }',
                    description: 'A button in the toast. A click closes the toast, then calls onClick.',
                },
                {
                    name: 'timeout',
                    type: 'number',
                    defaultValue: '3000',
                    description: 'The time before the toast closes, in milliseconds. 0 keeps it open.',
                },
            ],
        },
        {
            component: 'toast(title, { data })',
            rows: [
                {
                    name: 'image',
                    type: 'ReactNode',
                    description: 'A decorative image placed in the toast. Position it with absolute classes.',
                },
                {
                    name: 'align',
                    type: "'start' | 'center'",
                    defaultValue: "'center'",
                    description: 'Aligns the icon and buttons with the top or the middle of the text.',
                },
            ],
        },
        {
            component: 'Toast.Viewport',
            rows: [
                {
                    name: 'container',
                    type: 'HTMLElement | ShadowRoot | RefObject | null',
                    description: 'The element that the toasts render into. The default is the document body.',
                },
            ],
        },
    ],
}
