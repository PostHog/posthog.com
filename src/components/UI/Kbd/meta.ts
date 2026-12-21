import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'Keyboard keys and shortcuts. The keys show a pressed state while the user holds them.',
    example: `
<Kbd.Shortcut keys={['meta', 'k']} />
`,
    notes: [
        'Key names: `meta` (or `cmd`), `ctrl`, `alt` (or `option`), `shift`, `enter`, `tab`, `backspace`, `delete`, `escape` (or `esc`), `space`, `up`, `down`, `left`, `right`; a different string shows as text.',
        '`meta` shows as ⌘ on a Mac and as Ctrl on other platforms. Do not write the symbols yourself.',
    ],
}
