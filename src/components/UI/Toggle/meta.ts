import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'A button that stays pressed, alone or in a group.',
    example: `
<ToggleGroup required value={view} onValueChange={setView} options={['List', 'Grid']} aria-label="View" />
`,
    notes: ['In a group, the look of the group overrides the look of each `Toggle`.'],
    see: ['Switch for a setting', 'Tabs for panels'],
}
