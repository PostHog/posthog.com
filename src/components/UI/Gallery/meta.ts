import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'A grid of images that open in a lightbox.',
    example: `
<Gallery label="Product screenshots" columns={2} items={[{ imageLight: funnelLight, imageDark: funnelDark, alt: 'A funnel insight', caption: 'Funnels' }]} />
`,
    notes: ['A click on a thumbnail opens a lightbox dialog. It is built in and cannot be turned off.'],
}
