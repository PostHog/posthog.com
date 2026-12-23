import React from 'react'
import { Snippet } from 'components/UI/Snippet'
import type { ComponentDoc } from '../../types'
import Reverse from './Reverse'
import reverseSource from '!!../../rawSourceLoader!./Reverse.tsx?raw'
import Fallback from './Fallback'
import fallbackSource from '!!../../rawSourceLoader!./Fallback.tsx?raw'
import Group from './Group'
import groupSource from '!!../../rawSourceLoader!./Group.tsx?raw'
import Sizes from './Sizes'
import sizesSource from '!!../../rawSourceLoader!./Sizes.tsx?raw'

const sizeType = "'sm' | 'md' | 'lg'"

export const doc: ComponentDoc = {
    slug: 'avatar',
    importPath: 'components/UI/Avatar',
    importNames: ['Avatar'],
    sourcePath: 'src/components/UI/Avatar',
    apiNote: 'Props that the library adds. Avatar.Group is a site component and takes all the props of a <div>.',
    baseUi: [{ label: 'Base UI Avatar', url: 'https://base-ui.com/react/components/avatar' }],
    examples: [
        {
            id: 'sizes',
            title: 'Sizes',
            description:
                'Use md (the default) in most places, sm in lists and dense UI, and lg in profile headers. Give the avatar a name to get the alt text and the initials.',
            Component: Sizes,
            source: sizesSource,
        },
        {
            id: 'fallback',
            title: 'Fallback',
            description:
                'The fallback shows while the image loads, when the image fails, and when there is none. By default, it is the initials of name. Set fallback to show something else.',
            Component: Fallback,
            source: fallbackSource,
        },
        {
            id: 'group',
            title: 'Stacked group',
            description:
                'Use a group for the people on a team or in a thread. Avatar.Group stacks its avatars and sets their size. max shows the first avatars and a "+N" count.',
            Component: Group,
            source: groupSource,
        },
        {
            id: 'reverse',
            title: 'Reverse stacking',
            description: 'Set reverse to keep the first avatar above later avatars. The visible order stays the same.',
            Component: Reverse,
            source: reverseSource,
        },
    ],
    notes: [
        <>
            Always give <Snippet.Inline>{'name'}</Snippet.Inline> or <Snippet.Inline>{'fallback'}</Snippet.Inline>.
            Images can fail or load slowly, and the initials show in that time.
        </>,
        <>
            Give <Snippet.Inline>{'Avatar.Group'}</Snippet.Inline> an <Snippet.Inline>{'aria-label'}</Snippet.Inline>,
            such as &quot;Team members&quot;.
        </>,
        <>
            <Snippet.Inline>{'max'}</Snippet.Inline> counts direct children, so a fragment of avatars counts as one.
        </>,
    ],
    props: [
        {
            component: 'Avatar',
            rows: [
                { name: 'src', type: 'string', description: 'The image URL. Without src, only the fallback shows.' },
                {
                    name: 'name',
                    type: 'string',
                    description:
                        'The name of the person. Sets the alt text and the initials of the fallback. Required, unless you pass alt.',
                },
                { name: 'alt', type: 'string', defaultValue: 'name', description: 'Alt text for the image.' },
                {
                    name: 'fallback',
                    type: 'ReactNode',
                    defaultValue: 'initials of name',
                    description: 'Shows while the image loads, when the image fails, and when there is none.',
                },
                {
                    name: 'size',
                    type: sizeType,
                    defaultValue: "'md'",
                    description: 'Diameter and text size. Inside an Avatar.Group, the group sets the size.',
                },
            ],
        },
        {
            component: 'Avatar.Group',
            rows: [
                { name: 'size', type: sizeType, defaultValue: "'md'", description: 'Sets the size of every avatar.' },
                {
                    name: 'reverse',
                    type: 'boolean',
                    defaultValue: 'false',
                    description: 'Places later avatars underneath earlier avatars. Does not change reading order.',
                },
                {
                    name: 'max',
                    type: 'number',
                    description:
                        'The number of avatars to show. A "+N" count replaces the rest. Without max, all show.',
                },
            ],
        },
    ],
}
