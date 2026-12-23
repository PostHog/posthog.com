import type { ComponentDoc } from '../../types'
import Basic from './Basic'
import basicSource from '!!../../rawSourceLoader!./Basic.tsx?raw'
import Surfaces from './Surfaces'
import surfacesSource from '!!../../rawSourceLoader!./Surfaces.tsx?raw'
import Vertical from './Vertical'
import verticalSource from '!!../../rawSourceLoader!./Vertical.tsx?raw'
import WithMenu from './WithMenu'
import withMenuSource from '!!../../rawSourceLoader!./WithMenu.tsx?raw'

export const doc: ComponentDoc = {
    slug: 'toolbar',
    importPath: 'components/UI/Toolbar',
    importNames: ['Toolbar'],
    sourcePath: 'src/components/UI/Toolbar',
    baseUi: [{ label: 'Base UI Toolbar', url: 'https://base-ui.com/react/components/toolbar' }],
    examples: [
        {
            id: 'basic',
            title: 'Actions for one object',
            description:
                'Give Toolbar a list of items. An item with an icon shows only the icon, and its label is the accessible name and the tooltip. An item with to is a link.',
            Component: Basic,
            source: basicSource,
        },
        {
            id: 'with-menu',
            title: 'With a menu',
            description:
                'Use a menu when one control has more than one action, such as export formats. Give an entry its own items, and its button opens a menu with them.',
            Component: WithMenu,
            source: withMenuSource,
        },
        {
            id: 'surfaces',
            title: 'Surfaces',
            description:
                'Use raised on the window background, plain inside a card so there is no box in a box, and outlined in a Section or other flat region.',
            Component: Surfaces,
            source: surfacesSource,
        },
        {
            id: 'vertical',
            title: 'Vertical',
            description:
                'Set orientation="vertical" to stack the controls. The up and down arrow keys then move focus, and separators are horizontal. Give each item an icon to keep the toolbar narrow.',
            Component: Vertical,
            source: verticalSource,
        },
    ],
    notes: ['A toolbar is one tab stop. The arrow keys move between its controls.'],
    props: [
        {
            component: 'Toolbar',
            rows: [
                {
                    name: 'items',
                    type: "readonly ('separator' | { label; icon?; onClick?; disabled?; to?; newWindow?; items? })[]",
                    description:
                        "The controls, in order. An entry is a button, an entry with to is a link, an entry with items is a button that opens a menu, and 'separator' draws a line. Required.",
                },
                {
                    name: 'appearance',
                    type: "'plain' | 'outlined' | 'raised'",
                    defaultValue: "'raised'",
                    description:
                        'Sets the toolbar surface. Plain has no border or fill. Outlined adds a border. Raised adds elevation.',
                },
                {
                    name: 'orientation',
                    type: "'horizontal' | 'vertical'",
                    defaultValue: "'horizontal'",
                    description: 'Sets the direction of the controls and the arrow keys that move focus.',
                },
                { name: 'children', type: 'ReactNode', description: 'Adds custom controls after the item entries.' },
                { name: 'aria-label', type: 'string', description: 'The accessible name of the toolbar.' },
                {
                    name: 'className',
                    type: 'string',
                    description: 'Classes for the toolbar, such as a width. The default width is 100%.',
                },
                {
                    name: '...props',
                    type: 'Base UI Toolbar.Root props',
                    description: 'All other props, such as disabled and loopFocus.',
                },
            ],
        },
        {
            component: 'Toolbar items entry',
            rows: [
                {
                    name: 'label',
                    type: 'string',
                    description:
                        'The text of the control. With an icon, the label is the accessible name and the tooltip. Required.',
                },
                {
                    name: 'icon',
                    type: 'ReactNode',
                    description: 'An icon that shows in place of the label.',
                },
                { name: 'onClick', type: '() => void', description: 'Runs when the user activates the control.' },
                {
                    name: 'disabled',
                    type: 'boolean',
                    description: 'Disables a button entry. Not available on a link entry.',
                },
                {
                    name: 'to',
                    type: 'string',
                    description:
                        'Makes the entry a link. An internal path renders a Gatsby link. Other values set href.',
                },
                { name: 'newWindow', type: 'boolean', description: 'With to: opens the page in a new site window.' },
                {
                    name: 'items',
                    type: 'readonly MenuEntry[]',
                    description:
                        'Makes the entry a button that opens a menu. The entries have the same form as the items of Menu. Do not set onClick or to on the same entry.',
                },
            ],
        },
    ],
}
