import React from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import './annotations.css'

export const PEN = { fontFamily: "'Sam Script', cursive" }
const LOOP_DURATION = 0.6
const LINE_DURATION = 0.35
const HEAD_DURATION = 0.12
/** Round caps show as dots at `pathLength` 0, so the ink stays hidden until it starts to draw. */
const draw = (start: number, duration: number, reduceMotion: boolean | null) =>
    ({
        initial: reduceMotion ? false : { pathLength: 0, opacity: 0 },
        animate: { pathLength: 1, opacity: 1 },
        transition: { duration, delay: start, opacity: { duration: 0, delay: start } },
    } as const)
const INK = {
    fill: 'none',
    strokeWidth: 1.75,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className: 'stroke-red',
} as const

type Point = { x: number; y: number }

/** A curved arrow from `from` to `to`, bent toward `via`, with its head along the curve. */
export const arrow = (from: Point, via: Point, to: Point): { line: string; head: string } => {
    const angle = Math.atan2(to.y - via.y, to.x - via.x)
    const barb = (turn: number) =>
        `${(to.x - 7 * Math.cos(angle + turn)).toFixed(1)} ${(to.y - 7 * Math.sin(angle + turn)).toFixed(1)}`
    return {
        line: `M ${from.x} ${from.y} Q ${via.x} ${via.y} ${to.x} ${to.y}`,
        head: `M ${barb(0.5)} L ${to.x} ${to.y} L ${barb(-0.5)}`,
    }
}

/**
 * A short handwritten note, in the same pen as the scale receipt. The ink draws in: the loop, then the
 * arrow's line, then its head. Render it in `AnimatePresence` to show and hide it. It can circle its
 * target with `loop`.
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
    path: ReturnType<typeof arrow>
    loop?: { cx: number; cy: number; rx: number; ry: number }
    children: string
}): JSX.Element => {
    const reduceMotion = useReducedMotion()
    const lineStart = loop ? 0.4 : 0
    return (
        <motion.g initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {loop && (
                <motion.ellipse
                    {...draw(0, LOOP_DURATION, reduceMotion)}
                    {...INK}
                    {...loop}
                    transform={`rotate(-4 ${loop.cx} ${loop.cy})`}
                />
            )}
            <motion.path {...draw(lineStart, LINE_DURATION, reduceMotion)} {...INK} d={path.line} />
            <motion.path {...draw(lineStart + LINE_DURATION, HEAD_DURATION, reduceMotion)} {...INK} d={path.head} />
            <text x={x} y={y} fontSize={22} transform={`rotate(${rotate} ${x} ${y})`} style={PEN} className="fill-red">
                {children}
            </text>
        </motion.g>
    )
}
