import React from 'react'
import { Snippet } from 'components/UI/Snippet'
import Link from 'components/Link'
import type { ComponentDoc } from '../../types'
import Groups from './Groups'
import groupsSource from '!!../../rawSourceLoader!./Groups.tsx?raw'
import IconButtons from './IconButtons'
import iconButtonsSource from '!!../../rawSourceLoader!./IconButtons.tsx?raw'
import Variants from './Variants'
import variantsSource from '!!../../rawSourceLoader!./Variants.tsx?raw'
import WithIcon from './WithIcon'
import withIconSource from '!!../../rawSourceLoader!./WithIcon.tsx?raw'
import Links from './Links'
import linksSource from '!!../../rawSourceLoader!./Links.tsx?raw'
import ExternalLink from './ExternalLink'
import externalLinkSource from '!!../../rawSourceLoader!./ExternalLink.tsx?raw'
import LinkGroup from './LinkGroup'
import linkGroupSource from '!!../../rawSourceLoader!./LinkGroup.tsx?raw'
import Confirm from './Confirm'
import confirmSource from '!!../../rawSourceLoader!./Confirm.tsx?raw'
import Additions from './Additions'
import additionsSource from '!!../../rawSourceLoader!./Additions.tsx?raw'

const sizeType = "'sm' | 'md' | 'lg'"

export const doc: ComponentDoc = {
    slug: 'button',
    importPath: 'components/UI/Button',
    importNames: ['Button', 'ButtonGroup'],
    sourcePath: 'src/components/UI/Button',
    baseUi: [{ label: 'Base UI Button', url: 'https://base-ui.com/react/components/button' }],
    examples: [
        {
            id: 'variants',
            title: 'Appearances and variants',
            description:
                'Use raised by default, flat in toolbars and repeated list actions, and outline next to a raised button. Use one primary per section for the main path. Use danger only for the final destructive act.',
            Component: Variants,
            source: variantsSource,
        },
        {
            id: 'sizes-states',
            title: 'Sizes and states',
            description:
                'Use md by default, sm in toolbars, table rows, cards, and status bars, and lg only for marketing hero calls to action. Click Save to see the loading state.',
            Component: Additions,
            source: additionsSource,
        },
        {
            id: 'with-icon',
            title: 'With an icon',
            description: 'icon goes before the label. iconPosition="end" moves it after. iconEnd adds a second icon.',
            Component: WithIcon,
            source: withIconSource,
        },
        {
            id: 'icon-buttons',
            title: 'Icon buttons',
            description:
                'A Button with an icon and no text is a square icon button. Give it an aria-label, and add tooltip to show that name on hover. Hover a button to see it.',
            Component: IconButtons,
            source: iconButtonsSource,
        },
        {
            id: 'groups',
            title: 'Button groups',
            description:
                'Buttons in a ButtonGroup take its appearance, variant, and size, and join edge to edge. Set orientation="vertical" to stack the buttons.',
            Component: Groups,
            source: groupsSource,
        },
        {
            id: 'confirm',
            title: 'Ask before the action',
            description:
                "Give a destructive button a question in confirm. A click opens an alert dialog, and onClick runs only when the person confirms. The dialog receives the button's variant. Its confirm label uses the button's children or 'Confirm' by default. Set confirm.confirmLabel to change it. The confirm button shows a spinner while an async onClick runs.",
            Component: Confirm,
            source: confirmSource,
        },
        {
            id: 'links',
            title: 'Links to site pages',
            description:
                'Give the button a site path in to for a call to action that opens another page, such as See pricing. It renders a link.',
            Component: Links,
            source: linksSource,
        },
        {
            id: 'external-links',
            title: 'External links',
            description:
                'Pass external to open the link in a new tab. The button adds an arrow to show that it leaves the site. Pass iconEnd to change the arrow, or iconEnd={false} to remove it.',
            Component: ExternalLink,
            source: externalLinkSource,
        },
        {
            id: 'link-groups',
            title: 'Links in a button group',
            description: 'Links in a ButtonGroup take its appearance, variant, and size, and join edge to edge.',
            Component: LinkGroup,
            source: linkGroupSource,
        },
    ],
    notes: [
        <>
            Over images, video, or a canvas, use <Link to="/components/ui/floating-button">FloatingButton</Link>.
        </>,
        <>
            Confirm actions that cannot be undone with an <Link to="/components/ui/alert-dialog">AlertDialog</Link>.
            With an explicit AlertDialog, put danger on the confirm button, not on the button that opens it.
        </>,
        <>
            Use <Snippet.Inline>{'loading'}</Snippet.Inline>, not <Snippet.Inline>{'disabled'}</Snippet.Inline>, while a
            request runs. The width stays the same and the button stays focusable.
        </>,
        <>
            For navigation, pass <Snippet.Inline>{'to'}</Snippet.Inline>. The button then renders a link. A link button
            does not forward a ref, and <Snippet.Inline>{'loading'}</Snippet.Inline> and{' '}
            <Snippet.Inline>{'disabled'}</Snippet.Inline> have no effect on it.
        </>,
        <>
            To use a library button as a Base UI trigger, pass it to <Snippet.Inline>{'render'}</Snippet.Inline>, for
            example <Snippet.Inline>{'<Popover.Trigger>'}</Snippet.Inline>.
        </>,
    ],
    props: [
        {
            component: 'Button',
            rows: [
                {
                    name: 'appearance',
                    type: "'flat' | 'raised' | 'outline'",
                    defaultValue: "'raised'",
                    description: 'The shape: flat, raised 3D, or outlined.',
                },
                {
                    name: 'variant',
                    type: "'primary' | 'secondary' | 'danger'",
                    defaultValue: "'secondary'",
                    description: 'The meaning and color: brand orange, neutral, or destructive red.',
                },
                { name: 'size', type: sizeType, defaultValue: "'md'", description: 'Height and text size.' },
                {
                    name: 'fullWidth',
                    type: 'boolean',
                    defaultValue: 'false',
                    description: 'Fills the width of the parent.',
                },
                {
                    name: 'align',
                    type: "'start' | 'center'",
                    defaultValue: "'center'",
                    description: 'Aligns the content of a wide button. Use start for a button in a vertical list.',
                },
                {
                    name: 'icon',
                    type: 'ReactNode',
                    description: 'An icon next to the text. With no text, the button is a square icon button.',
                },
                {
                    name: 'aria-label',
                    type: 'string',
                    description: 'The accessible name. An icon button must have one.',
                },
                {
                    name: 'tooltip',
                    type: 'ReactNode',
                    description: 'Text for a tooltip on the button. Pass tooltip with no value to show the aria-label.',
                },
                { name: 'iconEnd', type: 'ReactNode', description: 'A second icon after the label.' },
                {
                    name: 'loading',
                    type: 'boolean',
                    description: 'Shows a spinner and blocks actions. The width does not change.',
                },
                {
                    name: 'iconPosition',
                    type: "'start' | 'end'",
                    defaultValue: "'start'",
                    description: 'Which side of the text the icon goes on.',
                },
                {
                    name: 'confirm',
                    type: 'string | { title, description?, confirmLabel?, cancelLabel? }',
                    description: 'A question to ask in an alert dialog before onClick runs. Not for a button with to.',
                },
                {
                    name: 'to',
                    type: 'string',
                    description: 'A site path or a full URL. The button renders a link and also takes <a> props.',
                },
                { name: 'newWindow', type: 'boolean', description: 'With to: opens the page in a new site window.' },
                {
                    name: 'external',
                    type: 'boolean',
                    defaultValue: 'false',
                    description:
                        'With to: opens the link in a new browser tab and adds an arrow after the label. iconEnd changes the arrow, and iconEnd={false} removes it.',
                },
                {
                    name: 'contextMenu',
                    type: 'boolean',
                    defaultValue: 'true outside a group, false for a group segment',
                    description: 'With to: enables the site link context menu.',
                },
                {
                    name: 'event',
                    type: 'string',
                    description: 'With to: a PostHog event to capture when the user clicks.',
                },
            ],
        },
        {
            component: 'ButtonGroup',
            rows: [
                {
                    name: 'appearance',
                    type: "'flat' | 'raised' | 'outline'",
                    defaultValue: "'raised'",
                    description: 'The shape: flat, raised 3D, or outlined. Sets it for every button in the group.',
                },
                {
                    name: 'variant',
                    type: "'primary' | 'secondary' | 'danger'",
                    defaultValue: "'secondary'",
                    description:
                        'The meaning and color: brand orange, neutral, or destructive red. Sets it for every button in the group.',
                },
                { name: 'size', type: sizeType, defaultValue: "'md'", description: 'Sets the size of every button.' },
                {
                    name: 'orientation',
                    type: "'horizontal' | 'vertical'",
                    defaultValue: "'horizontal'",
                    description: 'Sets the direction in which the group arranges its buttons.',
                },
                {
                    name: 'disabled',
                    type: 'boolean',
                    defaultValue: 'false',
                    description: 'Blocks every button and fades the group as one unit.',
                },
            ],
        },
    ],
}
