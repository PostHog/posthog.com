import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'A modal window with a title bar, a body, and an optional footer or form.',
    example: `
<Dialog
    trigger={<Button>Invite teammate</Button>}
    title="Invite teammate"
    description="We send an invite by email."
    onFormSubmit={sendInvite}
    footer={<Form.Submit>Send invite</Form.Submit>}
>
    <Input label="Email" name="email" type="email" required />
</Dialog>
`,
    notes: ['The header always has an x close button. `Form.Submit` comes from `components/UI/Form`.'],
    see: ['AlertDialog to confirm an action', 'Drawer for a side panel', 'Popover for small content that is not modal'],
}
