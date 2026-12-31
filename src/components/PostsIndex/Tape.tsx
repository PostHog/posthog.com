import React from 'react'

// Torn-off strip outline, reused for both the fill and the edge stroke
const TAPE_PATH = 'M6 2 L114 1 L119 7 L115 13 L120 20 L116 27 L119 34 L113 41 L5 42 L1 34 L5 26 L0 19 L4 12 L1 6 Z'

function TapeStrip({
    className = '',
    stretch = false,
    opacity = 0.68,
}: {
    className?: string
    stretch?: boolean
    opacity?: number
}): JSX.Element {
    return (
        <svg
            viewBox="0 0 120 42"
            fill="none"
            preserveAspectRatio={stretch ? 'none' : undefined}
            className={`drop-shadow-sm ${className}`}
            aria-hidden="true"
        >
            <path d={TAPE_PATH} fill="#FFFDF2" fillOpacity={opacity} />
            <path d={TAPE_PATH} stroke="#000" strokeOpacity="0.06" strokeWidth="1" />
            {/* sheen along the top edge */}
            <path d="M6 2 L114 1 L116 4 L7 5 Z" fill="#fff" fillOpacity="0.5" />
        </svg>
    )
}

/**
 * Translucent strip of masking tape with torn ends. With children, it is a label: the tape stretches to fit the text,
 * and is a bit more solid so the text reads well. Set the text color and tilt with `className`.
 */
export default function Tape({
    className = '',
    children,
}: {
    className?: string
    children?: React.ReactNode
}): JSX.Element {
    if (!children) return <TapeStrip className={className} />
    return (
        <span className={`relative inline-flex max-w-full px-3 py-1 ${className}`}>
            <TapeStrip stretch opacity={0.85} className="absolute inset-0 size-full" />
            <span className="relative truncate text-[11px] font-bold uppercase leading-tight tracking-wider">
                {children}
            </span>
        </span>
    )
}
