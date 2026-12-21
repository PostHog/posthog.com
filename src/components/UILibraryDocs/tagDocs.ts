import type { DocProp } from './types'

export const tagColorsDescription =
    'Use white (the default) for neutral metadata, gray for a strong neutral label such as Deprecated, and a brand color when the label must stand out. A palette color, such as blue or purple, has no fixed meaning. For a status, use a status name: info, success, warning, error, or neutral. A status name gives the color that the library uses for that status in all components. Badge and Chip share these colors.'

export const tagAppearancesDescription =
    'Use solid (the default) for one label that must stand out. Use soft when there are many labels, such as tags in a list. White looks the same in both.'

export const tagPreviewDescription = (name: string): string =>
    `Pass the card content in preview. With to, the ${name} uses PreviewCard, which opens on hover or keyboard focus. Without to, the ${name} is a button and uses Popover, which also opens on click and tap. The content mounts only when the card opens.`

export const tagPreviewNote = (name: string): string =>
    `On a link ${name}, a preview repeats or extends what the link target shows. Do not put actions or required information in it, because touch users do not see it. A ${name} without to can hold them, because its card opens on tap.`

export const tagColorRow: DocProp = {
    name: 'color',
    type: "ColorOrStatus | 'white'",
    defaultValue: "'white'",
    description:
        'Sets a palette color, a status color, or neutral white. The status colors are neutral, info, success, warning, error, and brand.',
}

export const tagAppearanceRow: DocProp = {
    name: 'appearance',
    type: "'solid' | 'soft'",
    defaultValue: "'solid'",
    description: 'Sets the fill and border of a color other than white.',
}

export const tagLinkRows: DocProp[] = [
    { name: 'to', type: 'string', description: 'Makes the tag a link to this path or URL.' },
    { name: 'external', type: 'boolean', description: 'Opens the link in a new browser tab.' },
    { name: 'newWindow', type: 'boolean', description: 'Opens the linked page in a new site window.' },
]

export const tagPreviewRow = (name: string): DocProp => ({
    name: 'preview',
    type: 'ReactNode',
    description: `The content of a card that opens on hover. With to, it is a PreviewCard. Without to, the ${name} becomes a button with a Popover. Load the data for the card inside this content, so the request starts when the card opens.`,
})
