import type { ComponentDoc } from '../../types'
import Bars from './Bars'
import barsSource from '!!../../rawSourceLoader!./Bars.tsx?raw'
import Basic from './Basic'
import basicSource from '!!../../rawSourceLoader!./Basic.tsx?raw'
import Levels from './Levels'
import levelsSource from '!!../../rawSourceLoader!./Levels.tsx?raw'
import Padding from './Padding'
import paddingSource from '!!../../rawSourceLoader!./Padding.tsx?raw'
import Variants from './Variants'
import variantsSource from '!!../../rawSourceLoader!./Variants.tsx?raw'

export const doc: ComponentDoc = {
    slug: 'card',
    importPath: 'components/UI/Card',
    importNames: ['Card'],
    imports: [{ path: 'components/UI/Section', names: ['Section'] }],
    sourcePath: 'src/components/UI/Card',
    sourcePaths: ['src/components/UI/Section'],
    apiNote: 'Card and Section are site components. Card, Card.Footer, and Card.StatusBar accept div props.',
    examples: [
        {
            id: 'basic',
            title: 'Basic',
            description:
                'Use a card for a small group of related content, such as a feature, a plan, a setting, or a stat. Card takes a title, an icon, and a description. A Card.Footer holds the actions.',
            Component: Basic,
            source: basicSource,
        },
        {
            id: 'bars',
            title: 'Title and status bars',
            description:
                'Set title on Card to add a title bar. icon and meta go in that bar. The title bar and Card.StatusBar run to the card edges at every padding.',
            Component: Bars,
            source: barsSource,
        },
        {
            id: 'variants',
            title: 'Appearances',
            description:
                'Use solid (the default) for most cards. Use glass when the wallpaper should show through. Use dashed for a later or optional step, and say so in the text.',
            Component: Variants,
            source: variantsSource,
        },
        {
            id: 'levels',
            title: 'Levels and sections',
            description:
                'A card inside a card becomes an inset well, so nesting sets the level for you. Avoid a third level. Use a divider or white space instead.',
            Component: Levels,
            source: levelsSource,
        },
        {
            id: 'padding',
            title: 'Padding',
            description:
                'Use md (the default) for most cards. Use none when the content has its own edges, such as a table, an image, or a code block. Sm and lg are also available.',
            Component: Padding,
            source: paddingSource,
        },
    ],
    notes: [
        'To add space, use white space or a divider, not a card.',
        'Use Section only for a large flat region of a page, such as a long form or a group of cards. When you are not sure, use a card.',
    ],
    props: [
        {
            component: 'Card',
            rows: [
                {
                    name: 'title',
                    type: 'ReactNode',
                    description: 'Adds a title bar with this title. icon, meta, and actions go to that bar.',
                },
                { name: 'icon', type: 'ReactNode', description: 'An icon before the title. Needs title.' },
                {
                    name: 'meta',
                    type: 'ReactNode',
                    description: 'Short text on the right of the title bar, in the code font. Needs title.',
                },
                {
                    name: 'actions',
                    type: 'ReactNode',
                    description: 'Buttons on the right of the title bar, after the meta text. Needs title.',
                },
                { name: 'description', type: 'ReactNode', description: 'Secondary text above the content.' },
                { name: 'children', type: 'ReactNode', description: 'The content, after the description.' },
                {
                    name: 'appearance',
                    type: "'glass' | 'solid' | 'dashed'",
                    defaultValue: "'solid'; 'glass' inside glass cards",
                    description: 'Selects the material independently of level. A child can select its own appearance.',
                },
                {
                    name: 'level',
                    type: '1 | 2',
                    defaultValue: 'parent + 1',
                    description:
                        '1 is a raised card and 2 is an inset well. A card inside a card is level 2. Sections do not count.',
                },
                {
                    name: 'padding',
                    type: "'none' | 'sm' | 'md' | 'lg'",
                    defaultValue: "'md'",
                    description: 'The inner padding (12, 16, or 24px) and the gap between children (8, 12, or 16px).',
                },
            ],
        },
        {
            component: 'Card.TitleBar',
            rows: [
                { name: 'children', type: 'ReactNode', description: 'The title.' },
                { name: 'icon', type: 'ReactNode', description: 'An icon before the title.' },
                { name: 'meta', type: 'ReactNode', description: 'Short text on the right, in the code font.' },
                { name: 'actions', type: 'ReactNode', description: 'Buttons on the right, after the meta text.' },
            ],
        },
        {
            component: 'Card.StatusBar',
            rows: [{ name: 'children', type: 'ReactNode', description: 'Counts, status, or code for the footer bar.' }],
        },
        {
            component: 'Section.Root',
            rows: [
                {
                    name: 'padding',
                    type: "'none' | 'sm' | 'md' | 'lg'",
                    defaultValue: "'md'",
                    description: 'The same padding scale as Card.',
                },
            ],
        },
    ],
}
