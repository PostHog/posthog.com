import React from 'react'
import Link from 'components/Link'
import type { ComponentDoc } from '../../types'
import Confirm from './Confirm'
import confirmSource from '!!../../rawSourceLoader!./Confirm.tsx?raw'
import Delete from './Delete'
import deleteSource from '!!../../rawSourceLoader!./Delete.tsx?raw'
import LongContent from './LongContent'
import longContentSource from '!!../../rawSourceLoader!./LongContent.tsx?raw'

export const doc: ComponentDoc = {
    slug: 'alert-dialog',
    importPath: 'components/UI/AlertDialog',
    importNames: ['AlertDialog'],
    sourcePath: 'src/components/UI/AlertDialog',
    baseUi: [{ label: 'Base UI Alert Dialog', url: 'https://base-ui.com/react/components/alert-dialog' }],
    examples: [
        {
            id: 'confirm',
            title: 'Confirm an action',
            description:
                'AlertDialog takes the title, the text, and the action. Set variant to danger for a destructive act. It colors the confirm button, not the button that opens the dialog. The header has no close button.',
            Component: Confirm,
            source: confirmSource,
        },
        {
            id: 'async',
            title: 'Wait for the action',
            description:
                'Give onConfirm an async function. The confirm button shows a spinner, the dialog stays open while the delete runs, and it closes when the delete ends.',
            Component: Delete,
            source: deleteSource,
        },
        {
            id: 'long-content',
            title: 'Long content',
            description:
                'Put more body content in children. It shows after the description. When the content is too long for the window, the body scrolls and the actions stay in view.',
            Component: LongContent,
            source: longContentSource,
        },
    ],
    notes: [
        <>
            Use an alert dialog only when the user must decide before going on, such as confirming a delete. A click
            outside does not close it. For anything else, use <Link to="/components/ui/dialog">Dialog</Link>.
        </>,
        <>Name each action by what it does, such as &quot;Delete project&quot;, not &quot;OK&quot;.</>,
    ],
    props: [
        {
            component: 'AlertDialog',
            rows: [
                {
                    name: 'trigger',
                    type: 'ReactElement',
                    description: 'The element that opens the dialog, usually a Button.',
                },
                { name: 'title', type: 'ReactNode', description: 'The title in the header. Required.' },
                { name: 'description', type: 'ReactNode', description: 'The text below the title.' },
                { name: 'children', type: 'ReactNode', description: 'More body content, after the description.' },
                { name: 'confirmLabel', type: 'ReactNode', description: 'The text of the confirm button. Required.' },
                {
                    name: 'cancelLabel',
                    type: 'ReactNode',
                    defaultValue: "'Cancel'",
                    description: 'The text of the cancel button.',
                },
                {
                    name: 'onConfirm',
                    type: '() => unknown',
                    description:
                        'The action. Required. When it returns a promise, the dialog stays open until the promise settles. If it rejects, the dialog stays open.',
                },
                {
                    name: 'variant',
                    type: "'primary' | 'secondary' | 'danger'",
                    defaultValue: "'primary'",
                    description: 'The variant of the confirm button. Use danger for a destructive act.',
                },
                { name: 'className', type: 'string', description: 'Classes for the popup.' },
            ],
        },
    ],
}
