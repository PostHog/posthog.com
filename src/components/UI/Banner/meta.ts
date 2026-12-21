import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'A full-width notice at the top of a page or window. Show one at a time.',
    example: `
<Banner color="info" title="New SDK version" action={<Button size="sm" to="/docs/libraries/js">Upgrade</Button>} dismissKey="sdk-1-200">
    posthog-js 1.200 loads flags faster.
</Banner>
`,
    notes: [
        '`onDismiss` or `dismissKey` adds the close button, and the banner hides itself. Do not also unmount it in state.',
    ],
    see: ['Note for a callout in the content', 'toast for the result of an action'],
}
