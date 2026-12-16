import React from 'react'

export const SCENE = { width: 800, height: 500 }

type RectProps = { x: number; y: number; width: number; height: number; rx?: number; className?: string }

export const Block = ({ className = '', rx = 4, ...rect }: RectProps): JSX.Element => (
    <rect rx={rx} className={`fill-accent ${className}`} {...rect} />
)

export const Card = ({ rx = 4, ...rect }: RectProps): JSX.Element => (
    <rect rx={rx} fill="none" className="stroke-border" vectorEffect="non-scaling-stroke" {...rect} />
)

/** A fill in the current scheme's background color, for panels like sidebars. */
export const Background = (rect: RectProps): JSX.Element => <rect className="fill-[rgb(var(--bg))]" {...rect} />

export const Rule = (line: { x1?: number; x2?: number; y1?: number; y2?: number }): JSX.Element => (
    <line className="stroke-border" vectorEffect="non-scaling-stroke" {...line} />
)

/** A demo canvas that keeps its 800×500 drawing and scales to fill its box. */
export const Scene = ({ children }: { children: React.ReactNode }): JSX.Element => (
    <svg
        viewBox={`0 0 ${SCENE.width} ${SCENE.height}`}
        preserveAspectRatio="xMidYMid slice"
        data-scheme="primary"
        aria-hidden
        className="block size-full bg-primary"
    >
        {children}
    </svg>
)
