import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'A row of menus, like an app menu bar.',
    example: `
<Menubar aria-label="Insight commands">
    <Menubar.Menu label="View">
        <Menu.Item onClick={showDashboard}>Show dashboard</Menu.Item>
    </Menubar.Menu>
</Menubar>
`,
    see: ['Menu for one menu', 'NavigationMenu for site links'],
}
