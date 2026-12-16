import React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { POINTER_PATH } from 'components/Home/DataStory/PressCursor'

const RIPPLE_MS = 400
const PRESS_MS = 150

/** The pointer starts toward `at`, and clicks at `press`. `x` and `y` are where its tip lands. */
export type PointerMove = { at: number; press: number; x: number; y: number }

/**
 * A mouse pointer that moves and clicks on a demo's clock. It shrinks a little on each click, and a
 * ripple in `className`'s color spreads from the tip.
 */
export const Pointer = ({
    elapsed,
    moves,
    start,
    visible,
    className,
}: {
    elapsed: number
    moves: PointerMove[]
    start: { x: number; y: number }
    visible: boolean
    className?: string
}): JSX.Element => {
    const position = moves.filter(({ at }) => at <= elapsed).pop() ?? start
    const press = moves.find(({ press }) => elapsed >= press && elapsed < press + RIPPLE_MS)

    return (
        <>
            <AnimatePresence>
                {press && (
                    <motion.circle
                        key={press.press}
                        cx={press.x + 1}
                        cy={press.y + 1}
                        fill="currentColor"
                        className={className}
                        initial={{ r: 2, opacity: 0.45 }}
                        animate={{ r: 16, opacity: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: RIPPLE_MS / 1000, ease: 'easeOut' }}
                    />
                )}
            </AnimatePresence>
            <motion.path
                d={POINTER_PATH}
                initial={false}
                animate={{
                    x: position.x,
                    y: position.y,
                    scale: press && elapsed < press.press + PRESS_MS ? 0.85 : 1,
                    opacity: visible ? 1 : 0,
                }}
                transition={{ type: 'spring', stiffness: 110, damping: 18 }}
                fill="black"
                stroke="white"
                strokeWidth={1.4}
                strokeLinejoin="round"
                style={{ transformOrigin: '1px 1px' }}
            />
        </>
    )
}
