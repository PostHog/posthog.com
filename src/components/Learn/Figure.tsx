import React from 'react'

import { FigurePlacementContext } from './FigureMarker'

interface FigureProps {
    /** Explicit, not auto-numbered: a guide has 2–3 figures and the order is editorial. */
    number?: number
    caption?: string
    /** Extra lines under the caption, e.g. an annotation legend. */
    children: React.ReactNode
    legend?: React.ReactNode
    /** Sent with marker events, for example `docs`, so opens outside the pocket guides can be filtered out. */
    placement?: string
}

/** A framed exhibit wrapping live components rather than screenshots. */
export default function Figure({ number, caption, legend, placement, children }: FigureProps): JSX.Element {
    return (
        <figure className="not-prose my-6 mx-0">
            <div className="overflow-hidden rounded border border-primary bg-accent p-3 dark:bg-accent-dark @md:p-4">
                <FigurePlacementContext.Provider value={placement}>{children}</FigurePlacementContext.Provider>
            </div>
            {caption && (
                <figcaption className="mt-2 text-sm leading-snug text-secondary">
                    <span className="text-xs font-bold uppercase tracking-wide text-orange">Fig. {number}</span> –{' '}
                    {caption}
                    {legend}
                </figcaption>
            )}
        </figure>
    )
}
