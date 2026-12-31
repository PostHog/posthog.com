import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'Switch between panels of content.',
    example: `
<Tabs
    aria-label="Insight type"
    items={[{ value: 'trends', label: 'Trends', content: <Trends /> }, { value: 'funnels', label: 'Funnels', content: <Funnels /> }]}
/>
`,
    notes: [
        'Omit `content` on each item and control `value` to use the tabs as a switcher with your own panel.',
        'Use the outline appearance by default.',
    ],
    see: ['ToggleGroup to switch a view with no panels', 'FeatureTabs for a product tour'],
}
