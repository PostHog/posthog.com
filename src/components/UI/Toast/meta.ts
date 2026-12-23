import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'A short notification that stacks in a corner. Call the toast() function.',
    example: `
toast.success('Insight saved', { description: 'Find it in your saved insights.', action: { label: 'Undo', onClick: restoreInsight } })
`,
    notes: [
        'A function, not a component: `toast(title: ReactNode, options?)`, `toast.success`, `toast.error`, `toast.warning`, `toast.info`; each returns the toast `id`',
        'The site mounts the provider in `gatsby-browser.tsx`; do not add a provider or a viewport.',
    ],
    see: ['Banner for a notice that stays', 'Note for a callout in the content'],
}
