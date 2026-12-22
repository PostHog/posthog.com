import React from 'react'

export default function Envelope({ className = '' }: { className?: string }): JSX.Element {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
        >
            <rect x="2.5" y="5" width="19" height="14" rx="1.5" />
            <path d="m3 6.5 9 7 9-7" />
        </svg>
    )
}
