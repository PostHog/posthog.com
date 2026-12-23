import React from 'react'
import { LINE, SHADOW, Pin } from '../ink'

/** The sign's size, in px: a strip of paper cut by hand, so its edges wander a little. */
const SIGN = { w: 236, h: 58 }
const SIGN_PATH = `M 2 3 L ${SIGN.w * 0.3} 0 L ${SIGN.w * 0.62} 2 L ${SIGN.w - 2} 0 L ${SIGN.w} ${SIGN.h * 0.45} L ${
    SIGN.w - 2
} ${SIGN.h} L ${SIGN.w * 0.55} ${SIGN.h - 2} L ${SIGN.w * 0.2} ${SIGN.h} L 0 ${SIGN.h - 1} L 2 ${SIGN.h * 0.5} Z`

/** The board's title, handwritten on a strip of white paper with a yellow pin, like a sign on a real community board. */
export default function CommunitySign(): JSX.Element {
    return (
        <h2 className="relative m-0 -rotate-[1.5deg]" style={{ width: SIGN.w, height: SIGN.h }}>
            <svg aria-hidden="true" className="absolute inset-0 overflow-visible" width={SIGN.w} height={SIGN.h}>
                <path d={SIGN_PATH} fill={SHADOW} transform="translate(0 4)" />
                <path d={SIGN_PATH} fill="#fff" stroke="#000" strokeWidth={LINE} strokeLinejoin="round" />
            </svg>
            <span
                className="relative flex h-full items-center justify-center pt-0.5 text-[34px] font-normal leading-none !text-black"
                style={{ fontFamily: "'Permanent Marker', sans-serif" }}
            >
                Community
            </span>
            <Pin color="yellow" />
        </h2>
    )
}
