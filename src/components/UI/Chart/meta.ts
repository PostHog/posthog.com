import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'Line, bar, pie, and sparkline charts in the site colors.',
    example: `
<LineChart labels={['Sep 1', 'Sep 8', 'Sep 15']} series={[{ key: 'signups', label: 'Signups', data: [320, 410, 380] }]} />
`,
    notes: [
        'All other props go to `@posthog/quill-charts`; this file adds only the theme and the frame. `ComboChart` and the `TimeSeries*` props are not typed here: read the quill-charts types.',
    ],
}
