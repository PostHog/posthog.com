import React from 'react'

export const Link = React.forwardRef(function Link(
    { to, activeClassName, partiallyActive, state, ...anchorProps },
    ref
) {
    return React.createElement('a', { ref, href: to, ...anchorProps })
})

export const navigate = () => undefined

export const useLocation = () => window.location

export const Script = () => null

export const graphql = () => null

export function useStaticQuery() {
    throw new Error(
        'useStaticQuery has no data in the mockup harness. Pass the data to the component as props, or use the dev server (pnpm start).'
    )
}
