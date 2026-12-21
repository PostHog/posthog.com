import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'A product video with light and dark sources.',
    example: `
<Video src={demoVideo} poster={demoPoster} label="A funnel insight being built" caption="Build a funnel in three clicks." />
`,
    notes: [
        "With autoplay it plays only while it is in view and the tab is visible. Always set `poster`, because `preload` is `'none'`.",
    ],
}
