import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'A short text hint on hover and focus.',
    example: `
<Tooltip content="Copy link">
    <Button aria-label="Copy link" icon={<IconCopy />} />
</Tooltip>
`,
    notes: [
        'The popup is not interactive, so do not put links or buttons in `content` (use `Popover`). On a `Button`, the `tooltip` prop does the same.',
    ],
    see: ['Button tooltip prop for a button', 'Popover for interactive content'],
}
