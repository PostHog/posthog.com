import React from 'react'
import { Snippet } from 'components/UI/Snippet'
import Link from 'components/Link'
import type { ComponentDoc } from '../../types'
import Controlled from './Controlled'
import controlledSource from '!!../../rawSourceLoader!./Controlled.tsx?raw'
import Form from './Form'
import formSource from '!!../../rawSourceLoader!./Form.tsx?raw'
import TitleBar from './TitleBar'
import titleBarSource from '!!../../rawSourceLoader!./TitleBar.tsx?raw'

export const doc: ComponentDoc = {
    slug: 'dialog',
    importPath: 'components/UI/Dialog',
    importNames: ['Dialog'],
    sourcePath: 'src/components/UI/Dialog',
    baseUi: [{ label: 'Base UI Dialog', url: 'https://base-ui.com/react/components/dialog' }],
    examples: [
        {
            id: 'title-bar',
            title: 'Basic',
            description:
                'Dialog takes a trigger, a title, a description, and a footer. The header shows the title and a close button. Put Dialog.Close buttons in the footer.',
            Component: TitleBar,
            source: titleBarSource,
        },
        {
            id: 'form',
            title: 'With a form',
            description:
                'Set onFormSubmit to put the body and the footer in a form. The submit button stays in the footer, and Enter submits the form. The dialog closes after onFormSubmit is done.',
            Component: Form,
            source: formSource,
        },
        {
            id: 'controlled',
            title: 'Open from your own state',
            description:
                'Set open and onOpenChange to open the dialog from your own state, such as from an action in a list row. Then the dialog needs no trigger. onFormSubmit saves the name, and then the dialog closes.',
            Component: Controlled,
            source: controlledSource,
        },
    ],
    notes: [
        <>
            Use a dialog for a focused task that interrupts the page. When the user must decide before going on, use{' '}
            <Link to="/components/ui/alert-dialog">AlertDialog</Link>. For a panel from a screen edge, use{' '}
            <Link to="/components/ui/drawer">Drawer</Link>. For light content next to a trigger, use{' '}
            <Link to="/components/ui/popover">Popover</Link>.
        </>,
        <>
            Every dialog needs a title. Dialog shows <Snippet.Inline>{'title'}</Snippet.Inline> in its header.
        </>,
        <>
            Set <Snippet.Inline>{'className'}</Snippet.Inline> to a width class, such as{' '}
            <Snippet.Inline>{'max-w-2xl'}</Snippet.Inline>, to change the width. The default is{' '}
            <Snippet.Inline>{'max-w-lg'}</Snippet.Inline>.
        </>,
    ],
    props: [
        {
            component: 'Dialog',
            rows: [
                { name: 'title', type: 'ReactNode', description: 'The title in the header. Required.' },
                {
                    name: 'trigger',
                    type: 'ReactElement',
                    description: 'The element that opens the dialog, usually a Button. Optional when you control open.',
                },
                {
                    name: 'open',
                    type: 'boolean',
                    description: 'Controls if the dialog is open. Use it with onOpenChange.',
                },
                {
                    name: 'onOpenChange',
                    type: '(open: boolean, eventDetails) => void',
                    description: 'Runs when the dialog opens or closes.',
                },
                { name: 'description', type: 'ReactNode', description: 'Text at the top of the body.' },
                {
                    name: 'footer',
                    type: 'ReactNode',
                    description: 'The actions below the body, such as Dialog.Close buttons.',
                },
                {
                    name: 'onFormSubmit',
                    type: '(formValues, eventDetails) => void',
                    description:
                        'Puts the body and the footer in a form. It gets the values by field name. The dialog closes after it is done.',
                },
                { name: 'className', type: 'string', description: 'Classes for the popup, such as a width.' },
                { name: 'children', type: 'ReactNode', description: 'The content of the body.' },
                {
                    name: '...props',
                    type: 'Base UI Dialog.Root props',
                    description: 'All other props, such as defaultOpen and modal. These are Base UI props.',
                },
            ],
        },
    ],
}
