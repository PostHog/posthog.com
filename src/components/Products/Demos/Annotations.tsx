import React from 'react'
import { motion } from 'framer-motion'
import './annotations.css'

export const PEN = { fontFamily: "'Sam Script', cursive" }
const DRAW = { initial: { pathLength: 0 }, animate: { pathLength: 1 }, transition: { duration: 0.6 } }
const INK = {
    fill: 'none',
    strokeWidth: 1.75,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className: 'stroke-red',
} as const

type Point = { x: number; y: number }

/** A curved arrow from `from` to `to`, bent toward `via`, with its head along the curve. */
export const arrow = (from: Point, via: Point, to: Point): string => {
    const angle = Math.atan2(to.y - via.y, to.x - via.x)
    const barb = (turn: number) =>
        `${(to.x - 7 * Math.cos(angle + turn)).toFixed(1)} ${(to.y - 7 * Math.sin(angle + turn)).toFixed(1)}`
    return `M ${from.x} ${from.y} Q ${via.x} ${via.y} ${to.x} ${to.y} M ${barb(0.5)} L ${to.x} ${to.y} L ${barb(-0.5)}`
}

/**
 * A short handwritten note, in the same pen as the scale receipt. The ink draws in, so render it in
 * `AnimatePresence` to show and hide it. It can circle its target with `loop`.
 */
export const Note = ({
    x,
    y,
    rotate,
    path,
    loop,
    children,
}: {
    x: number
    y: number
    rotate: number
    path: string
    loop?: { cx: number; cy: number; rx: number; ry: number }
    children: string
}): JSX.Element => (
    <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        {loop && <motion.ellipse {...DRAW} {...INK} {...loop} transform={`rotate(-4 ${loop.cx} ${loop.cy})`} />}
        <motion.path {...DRAW} {...INK} d={path} transition={{ ...DRAW.transition, delay: loop ? 0.4 : 0 }} />
        <text x={x} y={y} fontSize={22} transform={`rotate(${rotate} ${x} ${y})`} style={PEN} className="fill-red">
            {children}
        </text>
    </motion.g>
)
