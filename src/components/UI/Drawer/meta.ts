import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'A panel that slides in from an edge of the window.',
    example: `
<Drawer trigger={<Button>Settings</Button>} title="Insight settings" swipeDirection="right" footer={<Drawer.Close variant="primary">Done</Drawer.Close>}>
    <Switch label="Show legend" defaultChecked />
</Drawer>
`,
    notes: ['No `onFormSubmit` prop. Put a `Form` in the body.'],
    see: ['Dialog for a centered modal'],
}
