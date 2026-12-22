import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'A time such as "3 days ago", with the exact date on hover.',
    example: `
<RelativeTime date={post.createdAt} />
`,
    notes: ['The server render shows the UTC date; the relative text appears after hydration and updates each minute.'],
}
