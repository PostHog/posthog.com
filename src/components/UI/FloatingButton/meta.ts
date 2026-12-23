import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'A glass button that floats over images, video, or a canvas.',
    example: `
<FloatingButton icon={<IconArrowUp />} aria-label="Back to top" tooltip onClick={scrollToTop} />
`,
    notes: [
        'For controls that float on top of media or content. An icon with no children is a round icon button; it must have `aria-label`.',
    ],
    see: ['Button for each button that is not on top of media'],
}
