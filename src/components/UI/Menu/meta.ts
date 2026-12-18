import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'A dropdown of actions, links, checkboxes, radios, and submenus.',
    example: `
<Menu label="Options" items={[{ label: 'Rename', onClick: rename }, 'separator', { label: 'Docs', to: '/docs' }]} />
`,
    notes: [
        'An entry with `items` is a submenu, with `checked` or `onCheckedChange` a checkbox item, with `to` a link.',
        'Radio choice: `<Menu.RadioGroup value={sort} onValueChange={setSort}><Menu.RadioItem value="name">Name</Menu.RadioItem></Menu.RadioGroup>`',
    ],
    see: [
        'ContextMenu for right-click',
        'Menubar for a row of menus',
        'Select to select a value',
        'SplitButton for a main action with a menu',
    ],
}
