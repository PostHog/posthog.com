import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'Tabs that autoplay through product features with a progress bar.',
    example: `
<FeatureTabs
    appearance="hero"
    tabs={[{ value: 'replay', label: 'Session replay', icon: <IconRewindPlay className="size-5" />, content: <ReplaySlide />, color: 'bg-yellow', activeText: 'text-black', progressBar: 'bg-black/70' }]}
/>
`,
    notes: [
        "`color`, `activeText`, and `progressBar` are Tailwind classes (`'bg-green'`, `'text-white'`, `'bg-white'`), not color names. It always autoplays and has no controlled value.",
    ],
}
