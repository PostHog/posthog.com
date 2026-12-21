import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'A modal that asks the user to confirm or cancel before a destructive or final action.',
    example: `
<AlertDialog
    trigger={<Button>Delete project</Button>}
    title="Delete project?"
    description="You cannot undo this."
    confirmLabel="Delete project"
    variant="danger"
    onConfirm={deleteProject}
/>
`,
    notes: [
        'An async `onConfirm` shows a spinner and then closes the dialog. If it throws, the dialog stays open and shows no message.',
    ],
    see: ['Button confirm for a simple confirm step', 'Dialog for content or a form'],
}
