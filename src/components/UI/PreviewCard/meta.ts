import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'A card that previews a link on hover and focus.',
    example: `
<PreviewCard to="/handbook" content={<HandbookSummary />}>the handbook</PreviewCard>
`,
    notes: ['It opens on hover and focus only, so the content must not be the only way to get the information.'],
    see: ['Popover for interactive content', 'Tooltip for a short text hint'],
}
