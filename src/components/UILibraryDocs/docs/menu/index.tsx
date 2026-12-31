import React from 'react'
import { Snippet } from 'components/UI/Snippet'
import Link from 'components/Link'
import type { ComponentDoc } from '../../types'
import CheckboxItems from './CheckboxItems'
import checkboxItemsSource from '!!../../rawSourceLoader!./CheckboxItems.tsx?raw'
import Items from './Items'
import itemsSource from '!!../../rawSourceLoader!./Items.tsx?raw'
import OpenOnHover from './OpenOnHover'
import openOnHoverSource from '!!../../rawSourceLoader!./OpenOnHover.tsx?raw'
import RadioItems from './RadioItems'
import radioItemsSource from '!!../../rawSourceLoader!./RadioItems.tsx?raw'
import Submenu from './Submenu'
import submenuSource from '!!../../rawSourceLoader!./Submenu.tsx?raw'

export const doc: ComponentDoc = {
    slug: 'menu',
    importPath: 'components/UI/Menu',
    importNames: ['Menu'],
    sourcePath: 'src/components/UI/Menu',
    baseUi: [{ label: 'Base UI Menu', url: 'https://base-ui.com/react/components/menu' }],
    examples: [
        {
            id: 'items',
            title: 'Items',
            description:
                'Menu takes items. An entry can have an icon and a shortcut. A separator entry divides groups of items. A disabled item is muted. Set trigger to replace the default button.',
            Component: Items,
            source: itemsSource,
        },
        {
            id: 'checkbox-items',
            title: 'Checkbox items',
            description:
                'Use a checkbox item for a setting that the user turns on or off in the menu. Give an entry checked and onCheckedChange. The item shows a check mark when it is on.',
            Component: CheckboxItems,
            source: checkboxItemsSource,
        },
        {
            id: 'radio-items',
            title: 'Radio items',
            description:
                'Put Menu.RadioItem in a Menu.RadioGroup to select one value. Menu.GroupLabel names the group. Menu shows its children after the items.',
            Component: RadioItems,
            source: radioItemsSource,
        },
        {
            id: 'submenu',
            title: 'Submenu',
            description: 'An entry with its own items opens a submenu. Its trigger shows a chevron.',
            Component: Submenu,
            source: submenuSource,
        },
        {
            id: 'open-on-hover',
            title: 'Open on hover',
            description:
                'Set openOnHover for a menu in a navigation bar, where the user moves between menus. A click still opens the menu. delay and closeDelay set the wait before the menu opens and closes, in milliseconds.',
            Component: OpenOnHover,
            source: openOnHoverSource,
        },
    ],
    notes: [
        <>
            Use Menu for actions. To choose a value, use <Link to="/components/ui/select">Select</Link>. For site
            navigation, use <Link to="/components/ui/navigation-menu">NavigationMenu</Link>.
        </>,
        <>
            For an item that opens a page, set <Snippet.Inline>{'to'}</Snippet.Inline> on the entry.
        </>,
        <>A submenu opens at the side of its trigger and touches its parent menu.</>,
    ],
    props: [
        {
            component: 'Menu',
            rows: [
                {
                    name: 'label',
                    type: 'ReactNode',
                    description: 'The text of the default trigger button. Not used when trigger is set.',
                },
                {
                    name: 'trigger',
                    type: 'ReactElement',
                    description: 'Replaces the trigger button, for example with an icon-only Button.',
                },
                {
                    name: 'items',
                    type: "readonly ('separator' | { label; icon?; shortcut?; onClick?; to?; newWindow?; disabled?; checked?; onCheckedChange?; items? })[]",
                    description:
                        'The menu from data. An entry with to is a link, and an entry with items is a submenu. An entry with checked (boolean) is a checkbox item, and onCheckedChange gets the new state. A link entry shows no shortcut.',
                },
                {
                    name: 'children',
                    type: 'ReactNode',
                    description:
                        'Items that have no entry in items, such as Menu.RadioItem. They show after the items.',
                },
                {
                    name: 'openOnHover',
                    type: 'boolean',
                    defaultValue: 'false',
                    description: 'Opens the menu when the pointer is on the trigger. A click still opens it.',
                },
                {
                    name: 'delay',
                    type: 'number',
                    defaultValue: '100',
                    description: 'With openOnHover: the wait before the menu opens, in milliseconds.',
                },
                {
                    name: 'closeDelay',
                    type: 'number',
                    defaultValue: '0',
                    description:
                        'With openOnHover: the wait before the menu closes after the pointer leaves, in milliseconds.',
                },
                {
                    name: 'open, defaultOpen, onOpenChange, modal, disabled',
                    type: 'Base UI Menu.Root props',
                    description: 'Control the open state and block the menu. These are Base UI props.',
                },
                {
                    name: 'sideOffset',
                    type: 'number',
                    defaultValue: '4',
                    description: 'The gap between the trigger and the menu, in pixels.',
                },
                {
                    name: 'container',
                    type: 'HTMLElement | ShadowRoot | RefObject | null',
                    description: 'The element that the menu renders into. The default is the document body.',
                },
                {
                    name: '...props',
                    type: 'Base UI Menu.Popup and Menu.Positioner props',
                    description: 'All other props, such as align and className, go to the menu popup.',
                },
            ],
        },
    ],
}
