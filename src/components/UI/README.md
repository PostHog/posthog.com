# UI library

Accessible UI primitives for PostHog.com, built on [Base UI](https://base-ui.com/react/overview/quick-start) (`@base-ui/react`) and styled with the site's Tailwind tokens.

See every component live at [`/components/ui`](/components/ui). Each component has its own page there, with live examples, their source code, usage notes, and the props that the library adds. See [Docs pages](#docs-pages).

## Explore it from the terminal

`pnpm ui` reads the component files and prints what you need to use a component. It is made for agents and for people who work in a terminal. The props, types, defaults, and parts come from the code, so the output cannot go out of date.

| Command | Output |
| --- | --- |
| `pnpm ui` | Each component with one line that says when to use it |
| `pnpm ui Select Menu` | For each name: the import, an example, the props with types and defaults, the parts, notes, and related components |
| `pnpm ui Select.Trigger` | The props of one part |
| `pnpm ui Select --all` | The same, with the types of the Base UI props |
| `pnpm ui find confirm` | The components whose name, props, or notes contain the text |
| `pnpm ui Select --examples` | The source of the docs examples. `--example <id>` prints one |
| `pnpm ui guide` | The conventions of the library in one screen |

The text that the code cannot give comes from `meta.ts` in the folder of each component: `summary` (when to use it), `example`, `notes` (what the types do not say), `see` (related components), and `internal` (exports that are not for pages). The text of `pnpm ui guide` is in `src/components/UI/meta.ts`.

## Why this exists

The site uses Radix UI wrappers (`src/components/RadixUI`), Headless UI, and many one-off components. This library is the single place for new UI primitives. Existing wrappers will move to it over time. Until then, do not add new Radix or Headless UI wrappers – add the component here.

## Components

Use `appearance` for shape and material. Card, Tabs, FeatureTabs, Badge, Menubar, NavigationMenu, Table, and Toolbar use this prop. Buttons use `variant` for meaning and color. Status components use `color` for status color.

| Component | Import | Use | Base UI docs |
| --- | --- | --- | --- |
| Accordion | `components/UI/Accordion` | `<Accordion>` | [Accordion](https://base-ui.com/react/components/accordion) |
| AlertDialog | `components/UI/AlertDialog` | `<AlertDialog>` | [Alert Dialog](https://base-ui.com/react/components/alert-dialog) |
| Autocomplete | `components/UI/Autocomplete` | `<Autocomplete>` | [Autocomplete](https://base-ui.com/react/components/autocomplete) |
| Avatar | `components/UI/Avatar` | `<Avatar>` | [Avatar](https://base-ui.com/react/components/avatar) |
| Badge | `components/UI/Badge` | `<Badge>` | None (site component) |
| Banner | `components/UI/Banner` | `<Banner>` | None (site component) |
| Breadcrumbs | `components/UI/Breadcrumbs` | `<Breadcrumbs>` | None (site component) |
| Button, ButtonGroup | `components/UI/Button` | `<Button>` | [Button](https://base-ui.com/react/components/button) |
| Card | `components/UI/Card` | `<Card>` | None (site component) |
| Carousel | `components/UI/Carousel` | `<Carousel>` | None (site component) |
| Chart | `components/UI/Chart` | `<LineChart>`, `<BarChart>`, `<Sparkline>`, `<PieChart>`, `<BarList>` | None (site component) |
| Checkbox and CheckboxGroup | `components/UI/Checkbox` | `<Checkbox>`, `<CheckboxGroup>` | [Checkbox](https://base-ui.com/react/components/checkbox), [Checkbox Group](https://base-ui.com/react/components/checkbox-group) |
| Chip | `components/UI/Chip` | `<Chip>` | None (site component) |
| Choicebox | `components/UI/Choicebox` | `<Choicebox>` | None (site component) |
| CodeBlock | `components/UI/CodeBlock` | `<CodeBlock>` | None (site component) |
| Collapsible | `components/UI/Collapsible` | `<Collapsible>` | [Collapsible](https://base-ui.com/react/components/collapsible) |
| Combobox | `components/UI/Combobox` | `<Combobox>` | [Combobox](https://base-ui.com/react/components/combobox) |
| ContextMenu | `components/UI/ContextMenu` | `<ContextMenu>` | [Context Menu](https://base-ui.com/react/components/context-menu) |
| CopyButton | `components/UI/CopyButton` | `<CopyButton>` | None (site component) |
| Dialog | `components/UI/Dialog` | `<Dialog>` | [Dialog](https://base-ui.com/react/components/dialog) |
| Drawer | `components/UI/Drawer` | `<Drawer>` | [Drawer](https://base-ui.com/react/components/drawer) |
| Emphasis | `components/UI/Emphasis` | `<Emphasis>` | None (site component) |
| EmptyState | `components/UI/EmptyState` | `<EmptyState>` | None (site component) |
| FeatureTabs | `components/UI/FeatureTabs` | `<FeatureTabs>` | None (site component) |
| Field | `components/UI/Field` | `<Field>` | [Field](https://base-ui.com/react/components/field) |
| Fieldset | `components/UI/Fieldset` | `<Fieldset>` | [Fieldset](https://base-ui.com/react/components/fieldset) |
| FloatingButton, FloatingButtonGroup | `components/UI/FloatingButton` | `<FloatingButton>` | [Button](https://base-ui.com/react/components/button) |
| Form | `components/UI/Form` | `<Form>` | [Form](https://base-ui.com/react/components/form) |
| Gallery | `components/UI/Gallery` | `<Gallery>` | None (site component) |
| GradientText | `components/UI/GradientText` | `<GradientText>` | None (site component) |
| Input | `components/UI/Input` | `<Input>` | [Input](https://base-ui.com/react/components/input) |
| Kbd and Kbd.Shortcut | `components/UI/Kbd` | `<Kbd>` | None (site component) |
| Marquee | `components/UI/Marquee` | `<Marquee>` | None (site component) |
| Menu | `components/UI/Menu` | `<Menu>` | [Menu](https://base-ui.com/react/components/menu) |
| Menubar | `components/UI/Menubar` | `<Menubar>` | [Menubar](https://base-ui.com/react/components/menubar) |
| Meter | `components/UI/Meter` | `<Meter>` | [Meter](https://base-ui.com/react/components/meter) |
| MiddleTruncate | `components/UI/MiddleTruncate` | `<MiddleTruncate>` | None (site component) |
| NavigationMenu | `components/UI/NavigationMenu` | `<NavigationMenu>` | [Navigation Menu](https://base-ui.com/react/components/navigation-menu) |
| Note | `components/UI/Note` | `<Note>` | None (site component) |
| NumberField | `components/UI/NumberField` | `<NumberField>` | [Number Field](https://base-ui.com/react/components/number-field) |
| Pagination | `components/UI/Pagination` | `<Pagination>` | None (site component) |
| Popover | `components/UI/Popover` | `<Popover>` | [Popover](https://base-ui.com/react/components/popover) |
| PreviewCard | `components/UI/PreviewCard` | `<PreviewCard>` | [Preview Card](https://base-ui.com/react/components/preview-card) |
| Progress | `components/UI/Progress` | `<Progress>` | [Progress](https://base-ui.com/react/components/progress) |
| Radio and RadioGroup | `components/UI/Radio` | `<Radio>`, `<RadioGroup>` | [Radio](https://base-ui.com/react/components/radio) |
| RelativeTime | `components/UI/RelativeTime` | `<RelativeTime>` | None (site component) |
| RollingText | `components/UI/RollingText` | `<RollingText>` | None (site component) |
| RoughAnnotation | `components/UI/RoughAnnotation` | `<RoughAnnotation>` | None (site component) |
| ScrollArea | `components/UI/ScrollArea` | `<ScrollArea>` | [Scroll Area](https://base-ui.com/react/components/scroll-area) |
| SearchInput | `components/UI/SearchInput` | `<SearchInput>` | None (site component) |
| Section | `components/UI/Section` | Parts only | None (site component) |
| Select | `components/UI/Select` | `<Select>` | [Select](https://base-ui.com/react/components/select) |
| Separator | `components/UI/Separator` | `<Separator>` | [Separator](https://base-ui.com/react/components/separator) |
| Skeleton | `components/UI/Skeleton` | `<Skeleton>` | None (site component) |
| Slider | `components/UI/Slider` | `<Slider>` | [Slider](https://base-ui.com/react/components/slider) |
| Snippet and Snippet.Inline | `components/UI/Snippet` | `<Snippet>` | None (site component) |
| Spinner | `components/UI/Spinner` | `<Spinner>` | None (site component) |
| SplitButton | `components/UI/SplitButton` | `<SplitButton>` | None (site component) |
| Switch | `components/UI/Switch` | `<Switch>` | [Switch](https://base-ui.com/react/components/switch) |
| Table | `components/UI/Table` | `<Table>` | None (site component) |
| Tabs | `components/UI/Tabs` | `<Tabs>` | [Tabs](https://base-ui.com/react/components/tabs) |
| Textarea | `components/UI/Textarea` | `<Textarea>` | [Input](https://base-ui.com/react/components/input) (renders a `<textarea>`) |
| Toast | `components/UI/Toast` | Parts only | [Toast](https://base-ui.com/react/components/toast) |
| Toggle and ToggleGroup | `components/UI/Toggle` | `<Toggle>`, `<ToggleGroup>` | [Toggle](https://base-ui.com/react/components/toggle) |
| Toolbar | `components/UI/Toolbar` | `<Toolbar>` | [Toolbar](https://base-ui.com/react/components/toolbar) |
| Tooltip | `components/UI/Tooltip` | `<Tooltip>` | [Tooltip](https://base-ui.com/react/components/tooltip) |
| Tree, CheckboxTree, FileTree | `components/UI/Tree` | `<Tree>`, `<CheckboxTree>`, `<FileTree>` | None (site component) |
| Video | `components/UI/Video` | `<Video>` | None (site component) |

## Conventions

### Same parts and props as Base UI

Each component exports a namespace with the Base UI part names: `Select.Root`, `Select.Trigger`, `Select.Item`, and so on. Each part accepts every Base UI prop, including `render`, `className` (a string or a function of state), and `style`. The [Base UI docs](https://base-ui.com/react/overview/quick-start) apply directly.

The library changes Base UI in these ways:

1. **Default styles.** Each visible part has default classes. Your `className` merges on top with [`tailwind-merge`](https://github.com/dcastil/tailwind-merge), so `className="px-4"` replaces the default horizontal padding.
2. **Combined popup parts.** `Popup` renders Base UI's `Portal`, `Positioner`, and `Popup` together. Pass positioner props (`side`, `sideOffset`, `align`, `alignOffset`, `anchor`, `collisionPadding`, and others) and the portal's `container` prop to `Popup`.
3. **Built-in content where the site always shows it.** For example, `Select.Item` renders its check mark and text, `Accordion.Trigger` and `Collapsible.Trigger` render a chevron that turns when the panel opens, `Tooltip.Popup` renders an arrow, `Checkbox.Indicator` draws its check, and `Slider.Value` renders an odometer. Pass your own `children` to replace the default content.

### Components and their parts

Use each component directly: `<Select options={regions} />`, `<Dialog title="Rename" />`. This is the default, and it is the only use that the docs pages show.

Most components also export their parts (`Select.Root`, `Select.Trigger`, `Select.Popup`, `Select.Item`). You are free to use them. Use the parts when the props of the component cannot do what you need, for example custom content in an item or a custom trigger layout. The parts have the same names and props as the Base UI parts, so the Base UI docs in the table above are their reference, and the source file of each component shows which parts it exports. When you use the parts of a form control, you write its `Field` yourself.

```tsx
<Select.Root defaultValue="us">
    <Select.Trigger />
    <Select.Popup>
        <Select.Item value="us">US Cloud</Select.Item>
        <Select.Separator />
        <Select.Item value="eu">EU Cloud</Select.Item>
    </Select.Popup>
</Select.Root>
```

If you use the parts for the same thing more than one time, add a prop to the component instead.

Examples of direct use:

```tsx
<Checkbox label="Email me weekly reports" checked={checked} onCheckedChange={setChecked} />
<Switch label="Session replay" defaultChecked />
<RadioGroup options={['Monthly', 'Annual']} defaultValue="Monthly" aria-label="Billing period" />
<Input label="Work email" type="email" required />
<Textarea label="Message" description="We reply in one day." />
<NumberField label="Seats" min={1} defaultValue={5} />
<Select label="Region" options={regions} defaultValue="us" />
<Slider label="Sample rate" defaultValue={40} />
<Progress label="Export events" value={60} />
<Button to="/pricing" newWindow>See pricing</Button>
<Tooltip content="Copy">
    <Button aria-label="Copy" icon={<IconCopy />} />
</Tooltip>
<Avatar src={photo} name="James Hawkins" />
<Card title="Session replay" icon={<IconRewindPlay />} description="Watch how users move through your product." />
<Note color="warning" title="Check your plan">Session replay counts toward your quota.</Note>
<Banner color="info" title="New SDK version" onDismiss={hideBanner}>posthog-js 1.200 loads flags faster.</Banner>
<EmptyState icon={<IconSearch />} title="No results found" description="Try a different search." />
<Accordion>
    <Accordion.Item title="Is there a free tier?">Yes. Every product has one.</Accordion.Item>
</Accordion>
<Collapsible title="How do I install the snippet?">Paste it into the head of your site.</Collapsible>
<Choicebox value={plan} onValueChange={setPlan} aria-label="Plans">
    <Choicebox.Item value="team" title="Team" description="$20 per month" />
</Choicebox>
<Breadcrumbs items={[{ label: 'Docs', to: '/docs' }, 'Product analytics']} />
<ScrollArea className="h-40" aria-label="Recent events">{events}</ScrollArea>
<Meter label="Monthly events used" value={62} />
<Combobox label="Product" options={products} placeholder="e.g. Feature flags" />
<Combobox multiple label="Products" options={products} />
<Autocomplete label="Search the docs" options={pages} icon={<IconSearch />} />
<Table columns={columns} rows={events} rowKey="name" defaultSort={{ key: 'count', direction: 'descending' }} />
<CodeBlock language="ts" fileName="analytics.ts" code={captureExample} />
<ToggleGroup required value={view} onValueChange={setView} options={['List', 'Grid']} aria-label="View" />
<Button icon={<IconCopy />} aria-label="Copy" tooltip />
<Form onFormSubmit={saveSettings}>
    <Input label="Project name" name="name" required />
    <Form.Submit>Save</Form.Submit>
</Form>
<Dialog trigger={<Button>Share insight</Button>} title="Share insight" footer={<Dialog.Close variant="primary">Copy link</Dialog.Close>}>
    Anyone with the link can see this insight.
</Dialog>
<AlertDialog
    trigger={<Button>Delete project</Button>}
    title="Delete project?"
    description="You cannot undo this."
    confirmLabel="Delete project"
    variant="danger"
    onConfirm={deleteProject}
/>
<Drawer trigger={<Button>Settings</Button>} title="Insight settings">{fields}</Drawer>
<Popover trigger={<Button>What is this?</Button>} title="Feature flags" description="Roll out features to some users." />
<Menu label="Insight">
    <Menu.Item>Duplicate</Menu.Item>
    <Menu.Submenu label="Move to">
        <Menu.Item>Product analytics</Menu.Item>
    </Menu.Submenu>
</Menu>
<Menubar aria-label="Insight commands">
    <Menubar.Menu label="View">
        <Menu.Item>Show dashboard</Menu.Item>
    </Menubar.Menu>
</Menubar>
<Tabs aria-label="Insight type" items={[{ value: 'trends', label: 'Trends', content: <Trends /> }]} />
<PreviewCard to="/handbook" content={<HandbookSummary />}>the handbook</PreviewCard>
<Select label="Role" options={[{ label: 'Engineering', options: engineeringRoles }, { label: 'Design', options: designRoles }]} />
<SearchInput label="Find an event" error={searchError} />
<Fieldset legend="Billing">{fields}</Fieldset>
<Choicebox aria-label="Plan" options={[{ value: 'team', label: 'Team', description: '$20 per month' }]} />
<Menu.Item shortcut={['meta', 'd']}>Duplicate</Menu.Item>
<Spinner label="Loading replays" showLabel />
<Input label="Sample rate" suffix="%" />
<Input label="Website" prefix="https://" />
<RadioGroup label="Billing period" options={['Monthly', 'Annual']} defaultValue="Monthly" />
<Menu label="Options" items={[{ label: 'Rename', onClick: rename }, 'separator', { label: 'Docs', to: '/docs' }]} />
<SplitButton onClick={save} items={[{ label: 'Save as draft', onClick: saveDraft }]}>Save</SplitButton>
<ContextMenu items={[{ label: 'Copy link', onClick: copyLink }]}>Right-click this area</ContextMenu>
<Toolbar aria-label="Insight actions" items={[{ label: 'Edit', icon: <IconPencil />, onClick: edit }, 'separator', { label: 'Docs', to: '/docs' }]} />
<NavigationMenu aria-label="Site" items={[{ label: 'Docs', items: [{ label: 'API', to: '/docs/api' }] }, { label: 'Pricing', to: '/pricing' }]} />
<Field label="Email" description="We send the invoice here." error={emailError}>
    <Field.Control type="email" />
</Field>
```

A `Button` with an `icon` and no text is a square icon button, and `aria-label` sets its accessible name. Always give it an `aria-label`. The types also demand a `title` or an `aria-label` on `Popover`, and a `name` or an `alt` on `Avatar`.

`confirm` on a `Button` asks before it runs `onClick`. The dialog code loads on the first click:

```tsx
<Button variant="danger" confirm="Delete this project?" onClick={deleteProject}>Delete project</Button>
<Button confirm={{ title: 'Reset the key?', description: 'Apps that use the old key stop working.' }} onClick={resetKey}>Reset key</Button>
```

The dialog receives the button's `variant`. Its confirm label uses the button's children or "Confirm" by default. Set `confirm.confirmLabel` to change it. The confirm button shows a spinner while an async `onClick` runs, and then closes the dialog.

`toast` shows a toast from each place in the code, with no hook:

```tsx
toast.success('Insight saved')
toast('Insight deleted', { action: { label: 'Undo', onClick: restoreInsight } })
toast.promise(saveInsight(), { loading: 'Saving', success: 'Saved', error: 'Not saved' })
```

`AlertDialog.Action` runs an async `onClick`. It shows a spinner, keeps the dialog open while the action runs, and closes the dialog when the action is done. If the action throws, the dialog stays open and shows no message. Catch the error in `onClick`, show it (for example with `toast.error`), and throw again to keep the dialog open.

Some rules are now defaults, so you do not write them:

- The `Trigger` and `Close` parts of `Dialog`, `AlertDialog`, `Drawer`, `Menu`, and `Popover` are a `Button`. They take `appearance`, `variant`, `size`, `icon`, and `tooltip`. Pass `render` to use a different element.
- `Dialog.Form` wraps the body and the footer, and closes the dialog after `onFormSubmit` is done.
- `Banner` with `onDismiss` or `dismissKey` hides itself. `dismissKey` saves the dismissal in the browser.
- `NavigationMenu.Trigger` shows a chevron, and `NavigationMenu.Root` adds the popup.
- `Menu.Popup` in a `Menu.SubmenuRoot` opens at the side of its trigger.
- `LineChart`, `BarChart`, `ComboChart`, `TimeSeriesLineChart`, `TimeSeriesBarChart`, and `PieChart` are `h-64` unless you pass a height class. `Sparkline` and `BarList` have no wrapper height class. A numeric `height` reserves space when `fill` is not `true`.
- A `Field` outside a `Form` validates when the user leaves it.
- `Kbd.Shortcut` shows the keys of the platform of the user.

`ToggleGroup` takes one string as its value, and an array only with `multiple`. `tooltip` on a `Button` shows its `aria-label` in a tooltip, or the text that you give. `Form.Submit` shows a spinner while an async `onFormSubmit` runs.

`Note` and `Banner` show the status icon of their `color`; set `icon={false}` to hide it. `Slider`, `Progress`, and `Meter` show the value when they have a `label`. Set `showValue` to change that. `Tooltip` puts a child that cannot hold a ref, such as text, in a `<span>`. It shows no tooltip when `content` is empty.

### Rules for form controls

- A form control puts its control in a `Field` when it has a `label`, a `description`, an `error`, or a `validate` function. Without them, it renders only the control. This is the same for `Input`, `Textarea`, `NumberField`, `Select`, `Combobox`, `Autocomplete`, and `SearchInput`.
- `disabled` on a form control also disables its `Field`, so the label is muted.
- `validate` works on every form control, and the control shows the message that it returns as its error: `<Input label="Slug" validate={(value) => (String(value).includes(' ') ? 'Do not use spaces.' : null)} />`.
- `options` takes strings or `{ value, label, disabled }` objects. In `Select`, `RadioGroup`, `CheckboxGroup`, `ToggleGroup`, and `Choicebox`, the user does not type, so `label` can be a node, and `Select` values can be of each type. In `Combobox`, the user types to filter, so `value` and `label` must be strings (`TextOption`). In `Autocomplete`, the option is the text that goes into the input. `Autocomplete` accepts strings and groups with a string label and a list of strings.
- The scroll area of an overlay is `Body` in `Dialog`, `AlertDialog`, and `Drawer`. `Drawer.Content` is the same part under its Base UI name.

### Shared prop names

The same idea has the same prop name in each component:

| Prop | Meaning | Components |
| --- | --- | --- |
| `label`, `description`, `error` | The visible label, the help text, and the error message of a form control. `error` also marks the control as invalid | `Field`, `Input`, `Textarea`, `NumberField`, `SearchInput`, `Select`, `Combobox`, `Autocomplete`, `RadioGroup`, `CheckboxGroup`. `Checkbox`, `Radio`, and `Switch` also accept `description`, which shows only when `label` is set. `Slider`, `Progress`, and `Meter` accept `label` and can display their value |
| `options` | The choices, as strings or as `{ value, label, disabled }` objects | `Select`, `Combobox`, `RadioGroup`, `CheckboxGroup`, `ToggleGroup`, `Choicebox`. `Autocomplete` accepts strings and groups with a string label and a list of strings |
| `to` | The link target. An internal path uses the site router | `Button`, `Badge`, `Chip`, `Breadcrumbs.Link`, `Menu.LinkItem`, `NavigationMenu.Link`, `Toolbar.Link`, `PreviewCard.Trigger` |
| `newWindow` | Opens the page in a new site window. Same as `state={{ newWindow: true }}` | The components that take `to`, but not `Breadcrumbs.Link` |
| `external` | Opens the link in a new browser tab. A `Button` also adds an arrow after its label; pass `iconEnd` to change it, or `iconEnd={false}` to remove it | `Button`, `Badge`, `Chip` |
| `icon` | An icon before the text. The component sets its size | `Button`, `Toggle`, `Tabs.Tab`, `Menu.Item`, `Menu.LinkItem`, `Menu.SubmenuTrigger`, `Toolbar.Button` |
| `color` | A palette name (`blue`, `green`) or a status name (`info`, `success`, `warning`, `error`, `neutral`) | `Badge`, `Chip`, `Note`, `Banner`, `Progress`, `Meter`, `Emphasis`, `Snippet` |

`statusColors` in `colors.ts` is the one place that maps a status name to a palette color. To change the color of `success` or `warning` for each component, change it there.

Parts with no visual style (for example, `Root` on most popups) are the Base UI parts with no change.

`Button` has no `label` prop: use `aria-label` for the name of an icon button. On `Menu`, `Menu.Submenu`, and `Menubar.Menu`, `label` is the text of the trigger.

In a form control, `className` styles the control box, not the field around it. A control with no `label` and no `description` mounts again when its first `error` shows, and loses focus. Give a control that can show an `error` a `label`, or use the `Field` parts.

### Triggers and buttons

The `Trigger` and `Close` parts of `Dialog`, `AlertDialog`, `Drawer`, `Popover`, and `Menu` render a library `Button`. They take `appearance`, `variant`, `size`, `icon`, `iconEnd`, `loading`, and `tooltip`:

```tsx
<Popover.Trigger variant="primary">Open</Popover.Trigger>
```

To use a different element, pass it to `render`. The button props then have no effect. The same rule applies to the `trigger` prop of a component.

The `render` element must forward its `ref` and spread its props on the DOM node. `components/UI/Button` does this. `OSButton` does not, so do not pass it to `render`.

### Color schemes

Popups render in a portal at the end of `<body>`, outside the window that opened them. So each popup sets its own `data-scheme` (`primary` for most, `secondary` for tooltips). Colors use the scheme tokens (`bg-primary`, `bg-accent`, `border-primary`, `text-primary`, `text-secondary`, `text-muted`), so light mode, dark mode, and the classic skin work with no extra classes.

### Fields on see-through windows

Site windows are frosted glass, so the color behind a field changes with the wallpaper. Fields (inputs, selects, comboboxes, number and code fields), checkbox and radio boxes, tracks, and chips follow these rules. The classes are in `styles.ts` (`controlSurface`, `fieldSurface`, `fieldFocusVisible`, `fieldFocusWithin`, `fieldState`, `trackSurface`, `chip`).

- **Fill:** see-through white (35% in light mode, 8% in dark mode), so a field is lighter than the window behind it. Do not use a gray fill: a gray field looks disabled.
- **Edges and tints:** borders, dividers, and hover fills use the text color at low opacity, for example `rgb(var(--text-primary)/0.16)`. They darken a light window and lighten a dark one, so they work on every wallpaper. In light mode, a sunken surface (field, checkbox box, inset card, snippet) has a darker top border and no inner shadow. In dark mode, it has a dark inner top edge. `sunkenTopEdge` in `styles.ts` sets the top border. Radio boxes, switches, and slider and progress tracks keep a soft inner shadow in both modes.
- **Focus:** a darker border and a soft glow, both in the text color, like the focus ring on buttons.
- **Disabled:** a dashed border, a hatched fill, and 70% opacity, with no inner shadow.
- **Solid surfaces:** only floating surfaces (popups, dialogs, drawers, toasts) use the solid `bg-primary`, because they sit above other content.
- **Dark mode:** a `data-[...]` or `focus-visible` state that changes a fill or shadow also needs a `dark:` copy, because Tailwind puts `dark:` rules after state rules.
- **Forms plugin:** `@tailwindcss/forms` gives every input a blue focus ring and padding. `textInput` and `bareInput` (for an input inside a group) include `formsPluginReset` to remove them.
- **Touch text size:** on a touch pointer, editable text is 16px at every size (`touchFieldText`), because iOS Safari zooms into a focused field whose text is smaller than 16px.

### Animation

Components animate with CSS where possible: transitions on `transform`, `opacity`, colors, SVG strokes, panel heights (Accordion, Collapsible), and popup size (NavigationMenu, when the user moves between panels), and one keyframe animation (the site's `shimmer`) for an indeterminate progress bar. Content height changes (`useSmoothHeight`, used by Tabs, Combobox, and Textarea), Banner dismissal, and Combobox chip movement use the Web Animations API. Only an open Combobox runs a short frame loop while its field grows, and it skips that loop under reduced motion. Everything else stays cheap on pages that use many components. The shared patterns (depth, states, focus, motion, grain, glass, color, size, radius, and long text) are documented on the [Foundations](/components/ui/foundations) page.

- Checkbox and radio indicators stay mounted (`keepMounted`), so a toggle changes one attribute and the DOM does not change.
- Every animated part has a reduced-motion rule, such as `motion-reduce:transition-none`. Decorative loops stop; spinners keep turning slowly. Use `usePrefersReducedMotion` from `utils.ts` for JavaScript-driven motion.
- Popups animate with Base UI's `data-[starting-style]` and `data-[ending-style]` attributes. Animations skip only when Base UI reports `data-instant="group"` (switching between menubar menus) or `"trigger-change"`. Do not skip on every `data-instant`: Base UI also sets it for keyboard and right-click opens.
- Popups that contain an arrow must be `relative`. Otherwise the arrow measures from the positioner when the opening transform ends, and moves by the popup's border width.
- `Slider.Value` rolls each digit as a column of 0 to 9 that CSS draws with `content`, so the digits are not DOM text. Each step is one line height, so keep that line height a whole number of pixels. The default `text-sm` gives 20px.

### Imports

Import each component from its own folder. There is no barrel file, so a page bundles only the components that it uses.

```tsx
import { Select } from 'components/UI/Select'
```

## Add a component

1. Create `src/components/UI/<Name>/index.tsx`. Import the Base UI part from its subpath, for example `@base-ui/react/meter`.
2. Style each visible part with `withClassName(BasePart, classes)` from `utils.ts`. Use a `React.forwardRef` component only when the part must render extra content.
3. For a popup, combine `Portal`, `Positioner`, and `Popup` with `splitProps(props, positionerPropNames)`. Set `data-scheme` on the popup element. Copy `Popover/index.tsx` as a starting point.
4. Use the shared classes in `styles.ts` (`focusRing`, `popupSurface`, `popupTransition`, `menuItem`, and others) so that components stay consistent.
5. Use only project color tokens. Use `@container` queries, not media queries, for layout that depends on width. Base UI state attributes use the Tailwind 3 syntax `data-[checked]:`, `data-[popup-open]:`, `data-[starting-style]:`. Put `before:` and `after:` classes only on the element that must have that pseudo-element: in Tailwind 3, every `before:` class also creates an empty `::before`, which becomes an extra flex item.
6. Add a docs page for it. See [Docs pages](#docs-pages).
7. Add `meta.ts` beside `index.tsx`, then run `pnpm ui <Name>` and read the result as a new user of the component.

## Known traps

Each of these caused a real bug in this library. Check for them when you add or change a component.

- `cn()` uses tailwind-merge. It reads an arbitrary value that contains `%` as a size, so `text-[color-mix(...70%...)]` removes `text-xs`, and `border-[color-mix(...)]` removes the border width. Add a type hint: `text-[color:...]`, `border-[color:...]`.
- Global CSS reaches into components. The global `code` rule adds a border and a background (use `plainCode`). The `.prose table` rules set cell borders and 15px text (Table sets its cell classes with `!`). `.border-primary` beats a one-sided override (use `border-[rgb(var(--border))]`). `fieldset legend` has a background.
- Webpack resolves only the aliases in `gatsby-node.ts` (`components`, `hooks`, `lib`, `types`, `images`, `constants`, `logic`, `~`). `context/App` type-checks but stops the dev build. Import `context` and `utils` with a relative path.
- In Tailwind 3, `dark:` rules come after `data-*` and `focus-visible` rules, so a state that changes a fill or a shadow needs a `dark:` copy.
- `dir="rtl"` on a span reorders punctuation at its edges. Wrap the text in an inner `dir="ltr"` span (see MiddleTruncate).
- There is one README for the library, this file. Put component notes on the docs page.

## Docs pages

The docs site at `/components/ui` lives in `src/components/UILibraryDocs`. It works like Storybook: one page per component, and each example is a small file whose exact source the page shows.

- `catalog.ts` lists every page: its slug, name, one-line description, and category. The sidebar and the overview cards come from it.
- `docs/<slug>/` holds one file per example (a default-exported component that imports from `components/UI/...`) and an `index.tsx` that exports `doc: ComponentDoc`: the examples, the usage notes ("Things to know"), and tables of the props that the library adds. The examples and the props tables show the component used directly.
- `src/pages/components/ui/<slug>.tsx` is the route. It renders `<DocsPage doc={doc} />`.
- Import an example's source with `import fooSource from '!!../../rawSourceLoader!./Foo.tsx?raw'`. The `!!` prefix skips the site's loaders, and `rawSourceLoader.js` returns the file as a string. This needs no change to the Gatsby config.
- Usage notes for each component live in its `docs/<slug>/index.tsx`, not in this README. Read them there or on the page.
- Each preview's status bar has two icon buttons. One switches the site theme, the same as the site's own dark mode toggle. The other switches every preview between an opaque card and a transparent background. `UILibraryDocs/previewSurface.ts` keeps that choice in localStorage, so it applies to all previews and stays the same from page to page.

## Files

| File | Purpose |
| --- | --- |
| `utils.ts` | `withClassName` (adds default classes to a Base UI part), `mergeClassName`, `splitProps`, `positionerPropNames` |
| `styles.ts` | Shared Tailwind class strings: danger colors (`dangerFill`, `dangerText`), surfaces (`sectionSurface`, `cardLevels`, `surfacePaddings`, `surfaceDivider`), overlay shadows, focus rings, popup surface and transitions, menu and list items, menubar bars and triggers, text inputs, input groups, and field sizes, `plainCode`, dialog surfaces, progress bars |
| `toneIcons.ts` | The icon for each tone. Note, Banner, and Toast use it. |
