import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { cn } from '../../utils'

const AUTOPLAY_MS = 4000
// How many cards peek out behind the top one.
const VISIBLE = 3

type CampusPhoto = {
    campus: string
    /** Photo from the event the campus hosted. Without one, the card shows the campus name. */
    image?: string
}

// One card per event photo, captioned with the school name.
// TODO: swap in the Cloudinary links for the six photos in Fall-26/carousel.
const PHOTOS: CampusPhoto[] = [
    { campus: 'UC Davis' }, // ucdavis-group.jpg
    { campus: 'UC Irvine' }, // ucirvine-group.jpg
    { campus: 'UC San Diego' }, // ucsandiego-crowd.jpg
    { campus: 'University of Pittsburgh' }, // pitt-group.jpg
    { campus: 'UC Santa Cruz' }, // ucsantacruz-group.jpg
    { campus: 'UC Davis' }, // ucdavis-hats.jpg
]

// Fanned positions for the cards behind the top one.
const FAN = [
    { rotate: -3, x: 0, y: 0, scale: 1 },
    { rotate: 5, x: 18, y: -10, scale: 0.95 },
    { rotate: -8, x: -16, y: -16, scale: 0.9 },
]

// Hero photo stack: a fanned deck of event photos, captioned with the school name. It shuffles on
// its own, and on a tap or a sideways drag. Pauses on hover.
export default function CampusPhotoStack(): JSX.Element {
    const [order, setOrder] = useState(() => PHOTOS.map((_, i) => i))
    const [paused, setPaused] = useState(false)
    const next = () => setOrder((current) => [...current.slice(1), current[0]])

    useEffect(() => {
        if (paused) return
        const id = setInterval(next, AUTOPLAY_MS)
        return () => clearInterval(id)
    }, [paused])

    return (
        <div
            className="not-prose relative mx-auto aspect-[4/5] w-full max-w-[300px] select-none"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
        >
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
                            className={cn(
                                'absolute inset-0 flex flex-col rounded-lg border border-primary bg-primary p-2 shadow-xl',
                                top ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'
                            )}
                            style={{ zIndex: VISIBLE - depth }}
                            initial={false}
                            animate={FAN[depth]}
                            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                            drag={top ? 'x' : false}
                            dragSnapToOrigin
                            onDragEnd={(_, info) => Math.abs(info.offset.x) > 80 && next()}
                            onTap={top ? next : undefined}
                        >
                            <div className="relative flex-1 overflow-hidden rounded bg-accent">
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
                            </div>
                            <p className="m-0 px-1 pb-0.5 pt-2 text-sm font-bold">{photo.campus}</p>
                        </motion.div>
                    )
                })}
        </div>
    )
}
