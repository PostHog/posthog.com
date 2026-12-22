import React from 'react'
import { Snippet } from 'components/UI/Snippet'
import type { ComponentDoc } from '../../types'
import FieldsetFooter from './FieldsetFooter'
import fieldsetFooterSource from '!!../../rawSourceLoader!./FieldsetFooter.tsx?raw'
import ContactForm from './ContactForm'
import contactFormSource from '!!../../rawSourceLoader!./ContactForm.tsx?raw'
import FieldsetGroup from './FieldsetGroup'
import fieldsetGroupSource from '!!../../rawSourceLoader!./FieldsetGroup.tsx?raw'
import ServerErrors from './ServerErrors'
import SettingsForm from './SettingsForm'
import settingsFormSource from '!!../../rawSourceLoader!./SettingsForm.tsx?raw'
import serverErrorsSource from '!!../../rawSourceLoader!./ServerErrors.tsx?raw'

export const doc: ComponentDoc = {
    slug: 'form',
    importPath: 'components/UI/Form',
    importNames: ['Form'],
    imports: [{ path: 'components/UI/Fieldset', names: ['Fieldset'] }],
    sourcePath: 'src/components/UI/Form',
    baseUi: [
        { label: 'Base UI Form', url: 'https://base-ui.com/react/components/form' },
        { label: 'Base UI Fieldset', url: 'https://base-ui.com/react/components/fieldset' },
    ],
    examples: [
        {
            id: 'submit',
            title: 'Submit a form',
            description:
                'Put the controls and a Form.Submit button in Form. Form validates its fields when the user submits. If all fields are valid, onFormSubmit gets the values by field name.',
            Component: ContactForm,
            source: contactFormSource,
        },
        {
            id: 'server-errors',
            title: 'Errors from a server',
            description:
                'Set errors on Form, with each key a field name. The field with that name shows the message. The message goes away when the user changes the value.',
            Component: ServerErrors,
            source: serverErrorsSource,
        },
        {
            id: 'settings-form',
            title: 'A complete form',
            description:
                'Each control takes its label, its name, and its options as props. Form.Submit shows a spinner while the async onFormSubmit runs. The values show below the form after you submit.',
            Component: SettingsForm,
            source: settingsFormSource,
        },
        {
            id: 'fieldset',
            title: 'Group fields with a fieldset',
            description:
                'Fieldset draws a border around related fields. legend is the title of the group. The fields go into two columns when the container is wide.',
            Component: FieldsetGroup,
            source: fieldsetGroupSource,
        },
        {
            id: 'fieldsetfooter',
            title: 'Fieldset footer',
            description: 'Use Fieldset.Footer for helper text or actions below the fields.',
            Component: FieldsetFooter,
            source: fieldsetFooterSource,
        },
    ],
    notes: [
        <>
            Use <Snippet.Inline>{'Form.Submit'}</Snippet.Inline> for the submit button. It shows a spinner while an
            async <Snippet.Inline>{'onFormSubmit'}</Snippet.Inline> runs, and it prevents a second submit.
        </>,
        <>
            Give each control a <Snippet.Inline>{'name'}</Snippet.Inline>. It is the key in the submitted values and in{' '}
            <Snippet.Inline>{'errors'}</Snippet.Inline>.
        </>,
        <>
            Fields validate on submit, then again on each change. Set{' '}
            <Snippet.Inline>{'validationMode'}</Snippet.Inline> to validate earlier.
        </>,
        <>
            Group related fields in a <Snippet.Inline>{'Fieldset'}</Snippet.Inline>. Set{' '}
            <Snippet.Inline>{'disabled'}</Snippet.Inline> on it to disable them all.
        </>,
    ],
    props: [
        {
            component: 'Form',
            rows: [
                {
                    name: 'onFormSubmit',
                    type: '(formValues, eventDetails) => void',
                    description:
                        'Runs when the user submits valid fields. It gets the values by field name. Form.Submit shows a spinner until a promise from it settles.',
                },
                {
                    name: 'errors',
                    type: 'Record<string, string | string[]>',
                    description: 'Error messages from a server, by field name.',
                },
                {
                    name: 'className',
                    type: 'string',
                    description: 'Classes for the form. The default layout is a column with a gap of 4.',
                },
            ],
        },
        {
            component: 'Form.Submit',
            rows: [
                {
                    name: 'loading',
                    type: 'boolean',
                    defaultValue: 'true while onFormSubmit runs',
                    description: 'Shows a spinner and blocks a second submit.',
                },
                {
                    name: '...props',
                    type: 'ButtonProps',
                    description:
                        "All Button props. The defaults are type 'submit', appearance 'raised', and variant 'primary'.",
                },
            ],
        },
        {
            component: 'Fieldset',
            rows: [{ name: 'legend', type: 'ReactNode', description: 'The title of the group.' }],
        },
        {
            component: 'Fieldset.Footer',
            rows: [
                {
                    name: 'children',
                    type: 'ReactNode',
                    description:
                        'Helper text or actions below the fields. The footer renders a div with a top divider.',
                },
            ],
        },
        {
            component: 'Fieldset.Legend',
            rows: [
                {
                    name: 'render',
                    type: 'ReactElement | function',
                    defaultValue: '<legend />',
                    description: 'Renders a native legend element. Base UI renders a div.',
                },
            ],
        },
    ],
}
