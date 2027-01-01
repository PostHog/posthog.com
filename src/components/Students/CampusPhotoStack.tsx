import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion, type Variants } from 'framer-motion'
import { cn } from '../../utils'
import { GLOW } from './CampusWordmark'

const AUTOPLAY_MS = 4000
// How many cards peek out behind the top one.
const VISIBLE = 3

type CampusPhoto = {
    campus: string
    /** Photo from the event the campus hosted. Without one, the card shows the campus name. */
    image?: string
    /** Shown on the banner in place of the school name. */
    caption?: string
}

// One card per event photo, captioned with the school name.
const PHOTOS: CampusPhoto[] = [
    {
        campus: 'UC Davis',
        image: 'https://res.cloudinary.com/dmukukwp6/image/upload/w_800,c_limit,q_auto,f_auto/ucd_0_da36c8b7ef.jpeg',
    },
    {
        campus: 'UC Irvine',
        image: 'https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/ucirvine_group_917f00de21.jpg',
    },
    {
        campus: 'University of Pittsburgh',
        image: 'https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/pitt_hats_c2b278d329.jpg',
        caption: 'Real tough merch',
    },
    {
        campus: 'UC San Diego',
        image: 'https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/ucsandiego_group_f38b624672.jpg',
    },
    {
        campus: 'UC Davis',
        image: 'https://res.cloudinary.com/dmukukwp6/image/upload/w_800,c_limit,q_auto,f_auto/ucd_1_c842b31c89.png',
        caption: 'Product hype',
    },
    {
        campus: 'UC Santa Cruz',
        image: 'https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/ucsantacruz_group_d5cf8017db.jpg',
    },
    {
        campus: 'University of Pittsburgh',
        image: 'https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/pitt_group_7121d83df3.jpg',
    },
    {
        campus: 'UC Davis',
        image: 'https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/ucdavis_group_c948e3249a.jpg',
        caption: 'Building community',
    },
    {
        campus: 'UC Davis',
        image: 'https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/ucdavis_hats_791ee28025.jpg',
        caption: 'Real fresh drip',
    },
]

// Fanned positions for the cards behind the top one.
const FAN = [
    { rotate: -3, x: 0, y: 0, scale: 1 },
    { rotate: 5, x: 18, y: -10, scale: 0.95 },
    { rotate: -8, x: -16, y: -16, scale: 0.9 },
]

// The top card flies off this way when it leaves the deck: 1 = right, -1 = left.
const FLING: Variants = {
    fling: (dir: number) => ({
        x: dir * 380,
        y: -40,
        rotate: dir * 28,
        opacity: 0,
        zIndex: 10,
        transition: { duration: 0.4, ease: 'easeIn' as const },
    }),
}

// Hero photo stack: a fanned deck of instant photos with a quiet, glowing school caption. It shuffles on its
// own, and on a tap, a sideways drag, or a dot. The top card flings off when it leaves. Pauses on
// hover.
export default function CampusPhotoStack(): JSX.Element {
    const [order, setOrder] = useState(() => PHOTOS.map((_, i) => i))
    const [paused, setPaused] = useState(false)
    // Which way the top card flies off: 1 = right, -1 = left.
    const [direction, setDirection] = useState(1)

    const next = (dir = 1) => {
        setDirection(dir)
        setOrder((current) => [...current.slice(1), current[0]])
    }
    const jumpTo = (index: number) => {
        setDirection(1)
        setOrder((current) => {
            const at = current.indexOf(index)
            return [...current.slice(at), ...current.slice(0, at)]
        })
    }

    useEffect(() => {
        if (paused) return
        const id = setInterval(() => next(), AUTOPLAY_MS)
        return () => clearInterval(id)
    }, [paused])

    return (
        <div className="not-prose mx-auto w-full max-w-[300px] select-none">
            <div
                className="relative aspect-[4/5] w-full"
                onMouseEnter={() => setPaused(true)}
                onMouseLeave={() => setPaused(false)}
            >
                <AnimatePresence initial={false} custom={direction}>
                    {order
                        .slice(0, VISIBLE)
                        .map((index, depth) => ({ index, depth }))
                        .reverse()
                        .map(({ index, depth }) => {
                            const photo = PHOTOS[index]
                            const top = depth === 0
                            return (
                                <motion.div
                                    key={index}
                                    custom={direction}
                                    className={cn(
                                        'absolute inset-0 flex flex-col rounded-md bg-white p-2 shadow-xl',
                                        top ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'
                                    )}
                                    style={{ zIndex: VISIBLE - depth }}
                                    initial={{ ...FAN[VISIBLE - 1], opacity: 0 }}
                                    animate={{ ...FAN[depth], opacity: 1 }}
                                    variants={FLING}
                                    exit="fling"
                                    transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                                    drag={top ? 'x' : false}
                                    dragSnapToOrigin
                                    onDragEnd={(_, info) =>
                                        Math.abs(info.offset.x) > 80 && next(info.offset.x > 0 ? 1 : -1)
                                    }
                                    onTap={top ? () => next() : undefined}
                                >
                                    <div className="relative flex-1 overflow-hidden rounded-sm bg-accent">
                                        {photo.image ? (
                                            <img
                                                src={photo.image}
                                                alt={`A PostHog on Campus event at ${photo.campus}`}
                                                draggable={false}
                                                className="absolute inset-0 size-full object-cover"
                                            />
                                        ) : (
                                            <span className="absolute inset-0 flex items-center justify-center text-xs font-semibold uppercase tracking-wider text-secondary">
                                                Photos coming soon
                                            </span>
                                        )}
                                        {/* Caption over the bottom of the photo, in white with the lockup's glow. */}
                                        <p
                                            className={cn(
                                                'absolute inset-x-0 bottom-0 m-0 bg-gradient-to-t from-black/40 to-transparent px-3 pb-2.5 pt-8 text-center text-xs font-medium uppercase tracking-wider text-white',
                                                GLOW
                                            )}
                                        >
                                            {photo.caption ?? photo.campus}
                                        </p>
                                    </div>
                                </motion.div>
                            )
                        })}
                </AnimatePresence>
            </div>

            {/* One dot per photo. The active one stretches into a pill. */}
            <div className="mt-5 flex justify-center gap-1.5">
                {PHOTOS.map((photo, index) => (
                    <button
                        key={index}
                        type="button"
                        aria-label={`Show the ${photo.campus} photo`}
                        onClick={() => jumpTo(index)}
                        className={cn(
                            'h-2 rounded-full transition-all',
                            order[0] === index
                                ? 'w-5 bg-brand-tangerine'
                                : 'w-2 bg-black/15 hover:bg-black/30 dark:bg-white/20 dark:hover:bg-white/40'
                        )}
                    />
                ))}
            </div>
        </div>
    )
}
