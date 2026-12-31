export type ComponentMeta = {
    summary: string
    example: string
    notes?: string[]
    see?: string[]
    internal?: string[]
}

export const guide = `
UI library conventions (src/components/UI, built on Base UI). Full text: src/components/UI/README.md

Import each component from its own folder: import { Select } from 'components/UI/Select'. There is no barrel file.

Use the component directly: <Select options={...} />. Each component also has parts (Select.Root, Select.Trigger).
Use the parts only when a prop cannot do the job. The parts keep the Base UI names and props, so the Base UI docs apply.
If you use the parts for the same thing more than one time, add a prop to the component.

Shared prop names
  label, description, error, validate   field text on each form control; error also marks the control invalid
  options                               the choices: strings or { value, label, disabled?, description? }
  items                                 the entries of Menu, ContextMenu, Toolbar, Tabs, Breadcrumbs, Tree
  to, newWindow, external               to makes a link; newWindow opens a site window; external opens a browser tab
  icon, iconEnd                         a node; the component sets its size
  appearance                            shape and material (raised, outline, flat, plain, inset, line)
  variant                               meaning of a button (primary, secondary, danger)
  color                                 a palette name (blue, green) or a status name (info, success, warning, error, neutral)
  size                                  sm, md (default), lg
  trigger                               the element that opens an overlay; it must forward its ref (Button does, OSButton does not)
  tooltip, confirm, loading             on Button and on each part that renders a Button
  aria-label                            the name of a control with no visible label, and of an icon button

Forms
  A control needs a name to be in the values of <Form onFormSubmit>. Fields in a Form validate on submit.
  A control with a label, description, error, or validate renders in a Field. className styles the control box.
  Give a control that can show an error a label.

Style
  Use only the project Tailwind tokens (bg-primary, bg-accent, border-primary, text-primary, text-secondary, text-muted).
  Use @container queries, not media queries, because each window can be resized.
  Popups render in a portal and set their own color scheme. Do not add dark: classes for them.

Rules of thumb
  One primary button for each section. Raised on a window, plain in a card, outlined in a Section.
  Radio for two or three options, Select from four, Choicebox when options need a description.
  Checkbox in a submitted form, Switch for a setting that applies immediately.
  Badge to read, Chip to act on. Banner at the top of a page, Note in the content, toast for the result of an action.

After you change a component, add or update its example in src/components/UILibraryDocs/docs/<slug> and its meta.ts.
`
