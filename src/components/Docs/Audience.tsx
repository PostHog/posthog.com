import React from 'react'

type SlotProps = { children: React.ReactNode }

// People read the rendered page. Agents read its Markdown export, `<page>.md`, which `gatsby/turndownService.ts`
// builds from the page HTML. It drops `data-audience="humans"` elements and keeps hidden ones.
const HUMANS = { 'data-audience': 'humans' }

// A single HTML element carries the marker itself, so a control keeps its place among its siblings, including the
// borders that `divide-x` draws between them. Anything else gets a wrapper that `contents` keeps out of layout.
const Humans = ({ children }: SlotProps): JSX.Element =>
    React.isValidElement(children) && typeof children.type === 'string' ? (
        React.cloneElement(children, HUMANS)
    ) : (
        <div className="contents" {...HUMANS}>
            {children}
        </div>
    )

const Agents = ({ children }: SlotProps): JSX.Element => (
    <div className="hidden" data-audience="agents">
        {children}
    </div>
)

/**
 * Says one thing to people and another to agents, such as a prompt to copy for a person and the instructions it
 * points at for an agent. A slot can stand alone: components wrap page-only controls, such as copy buttons, in
 * `Audience.Humans`.
 *
 * Import it on the page: MDX resolves `Audience.Humans` only through an import, not through a global component.
 *
 * ```mdx
 * import Audience from "components/Docs/Audience"
 *
 * <Audience>
 *     <Audience.Humans>Content for the page</Audience.Humans>
 *     <Audience.Agents>Content for the Markdown export</Audience.Agents>
 * </Audience>
 * ```
 */
export const Audience = ({ children }: SlotProps): JSX.Element => <>{children}</>

Audience.Humans = Humans
Audience.Agents = Agents

export default Audience
