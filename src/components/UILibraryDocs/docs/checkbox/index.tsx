import React from 'react'
import { Snippet } from 'components/UI/Snippet'
import type { ComponentDoc } from '../../types'
import { InputChoiceGuide } from '../../ChoiceGuide'
import Controlled from './Controlled'
import controlledSource from '!!../../rawSourceLoader!./Controlled.tsx?raw'
import Description from './Description'
import InForm from './InForm'
import inFormSource from '!!../../rawSourceLoader!./InForm.tsx?raw'
import descriptionSource from '!!../../rawSourceLoader!./Description.tsx?raw'
import Disabled from './Disabled'
import disabledSource from '!!../../rawSourceLoader!./Disabled.tsx?raw'
import Group from './Group'
import groupSource from '!!../../rawSourceLoader!./Group.tsx?raw'
import GroupOptions from './GroupOptions'
import groupOptionsSource from '!!../../rawSourceLoader!./GroupOptions.tsx?raw'
import States from './States'
import statesSource from '!!../../rawSourceLoader!./States.tsx?raw'

export const doc: ComponentDoc = {
    slug: 'checkbox',
    importPath: 'components/UI/Checkbox',
    importNames: ['Checkbox', 'CheckboxGroup'],
    sourcePath: 'src/components/UI/Checkbox',
    baseUi: [
        { label: 'Base UI Checkbox', url: 'https://base-ui.com/react/components/checkbox' },
        { label: 'Base UI Checkbox Group', url: 'https://base-ui.com/react/components/checkbox-group' },
    ],
    examples: [
        {
            id: 'states',
            title: 'States',
            description:
                'Checkbox takes a label. A checkbox is unchecked, checked, or indeterminate. The box shows a check mark or a dash.',
            Component: States,
            source: statesSource,
        },
        {
            id: 'controlled',
            title: 'Controlled',
            description: 'Pass checked and onCheckedChange to keep the state in your component.',
            Component: Controlled,
            source: controlledSource,
        },
        {
            id: 'disabled',
            title: 'Disabled',
            description: 'A disabled box has 50% opacity, and its label text is muted.',
            Component: Disabled,
            source: disabledSource,
        },
        {
            id: 'group',
            title: 'Checkbox group',
            description:
                'CheckboxGroup takes options and a label. It keeps the values of the checked boxes in one array.',
            Component: GroupOptions,
            source: groupOptionsSource,
        },
        {
            id: 'in-form',
            title: 'In a form',
            description:
                'Give the group a name. Form then submits the values of the checked boxes under that name. Click Save to see the values.',
            Component: InForm,
            source: inFormSource,
        },
        {
            id: 'description',
            title: 'Description',
            description:
                'Add a description when a label alone does not tell the user what the option does. The text shows below the label. Checkbox takes the same prop.',
            Component: Description,
            source: descriptionSource,
        },
        {
            id: 'select-all',
            title: 'Select all',
            description:
                'Pass the checkboxes as children when the group needs a parent checkbox. The parent checkbox checks or clears all items.',
            Component: Group,
            source: groupSource,
        },
    ],
    notes: [
        <InputChoiceGuide key="guide" />,
        <>
            Pass <Snippet.Inline>{'label'}</Snippet.Inline> to <Snippet.Inline>{'Checkbox'}</Snippet.Inline>, so a click
            on the text toggles it.
        </>,
        <>
            For select all, pass <Snippet.Inline>{'allValues'}</Snippet.Inline> to{' '}
            <Snippet.Inline>{'CheckboxGroup'}</Snippet.Inline> and add a <Snippet.Inline>{'Checkbox'}</Snippet.Inline>{' '}
            with <Snippet.Inline>{'parent'}</Snippet.Inline>.
        </>,
        <>
            <Snippet.Inline>{'Checkbox.Mark'}</Snippet.Inline> draws the box without a control. Use it inside another
            control, such as a menu item, that has the checked state.
        </>,
    ],
    props: [
        {
            component: 'Checkbox',
            rows: [
                {
                    name: 'label',
                    type: 'ReactNode',
                    description:
                        'The text beside the box. With label, the checkbox renders inside a <label>. Without label, give the checkbox an accessible name.',
                },
                {
                    name: 'description',
                    type: 'ReactNode',
                    description: 'Help text below the label. It shows only when label is set.',
                },
                {
                    name: 'name',
                    type: 'string',
                    description:
                        'The name of the value in a form. Form gives the value to onFormSubmit under this name.',
                },
                { name: 'required', type: 'boolean', description: 'Makes a value necessary to submit the form.' },
                { name: 'disabled', type: 'boolean', description: 'Blocks the checkbox.' },
                {
                    name: 'value',
                    type: 'string',
                    description: 'The value that a group or a form gets when the box is checked.',
                },
                {
                    name: 'checked',
                    type: 'boolean',
                    description: 'The state, when your component keeps it. Use it with onCheckedChange.',
                },
                {
                    name: 'defaultChecked',
                    type: 'boolean',
                    defaultValue: 'false',
                    description: 'The state at the start, when the control keeps its own state.',
                },
                {
                    name: 'onCheckedChange',
                    type: '(checked: boolean, eventDetails) => void',
                    description: 'Runs when the user checks or unchecks the box.',
                },
            ],
        },
        {
            component: 'CheckboxGroup',
            rows: [
                {
                    name: 'options',
                    type: 'readonly (string | { value: string; label: ReactNode; description?: ReactNode; disabled?: boolean })[]',
                    description:
                        'One checkbox for each option. The description of an option shows below its label. With options, the group ignores children.',
                },
                {
                    name: 'label',
                    type: 'ReactNode',
                    description: 'A visible label for the group. It is also the accessible name.',
                },
                {
                    name: 'name',
                    type: 'string',
                    description: 'The name of the group in a form. The form submits the checked values under it.',
                },
                { name: 'description', type: 'ReactNode', description: 'Help text below the group.' },
                { name: 'error', type: 'ReactNode', description: 'An error message. Also marks the group as invalid.' },
                {
                    name: 'validate',
                    type: '(value, formValues) => string | string[] | null',
                    description:
                        'Returns an error message, or null when the selection is valid. The group must also have a name, or Form does not run the check. It can be async, but an async check does not stop a submit.',
                },
                { name: 'disabled', type: 'boolean', description: 'Blocks all checkboxes in the group.' },
                {
                    name: 'value',
                    type: 'string[]',
                    description: 'The checked values. Use it with onValueChange to control the group.',
                },
                { name: 'defaultValue', type: 'string[]', description: 'The initial checked values.' },
                {
                    name: 'onValueChange',
                    type: '(value: string[], eventDetails) => void',
                    description: 'Runs when the checked values change. It gets the new values.',
                },
            ],
        },
        {
            component: 'Checkbox.Mark',
            rows: [
                { name: 'checked', type: 'boolean', description: 'Shows the check mark.' },
                {
                    name: 'indeterminate',
                    type: 'boolean',
                    description: 'Shows the dash. It has priority over checked.',
                },
                { name: 'disabled', type: 'boolean', description: 'Shows the disabled style.' },
                { name: 'className', type: 'string', description: 'Classes for the box.' },
            ],
        },
    ],
}
