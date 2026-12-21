import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'A small label to act on or open: a person, a team, a post, a filter, or a selected value.',
    example: `
<Chip image={member.avatar} onRemove={() => removeMember(member.id)}>{member.name}</Chip>
`,
    notes: ['`onRemove` is not allowed with `to`, with `preview`, or with `size="inline"`.'],
    see: ['Badge for a label the user only reads'],
}
