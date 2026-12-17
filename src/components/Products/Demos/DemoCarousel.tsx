import React, { CSSProperties, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { IconArrowLeft, IconArrowRight, IconX } from '@posthog/icons'
import { FloatingIconButton } from 'components/UI/FloatingButton'
import { Chip } from 'components/UI/Chip'
import { cn } from '../../../utils'
import { DemoActive } from './active'
import './carousel.css'

/** Each window and its slide share a name, so a View Transition moves every window into its place in the carousel and back. */
export const POP_TRANSITION = 'demo-pop'
/** A faint edge drawn over the window, so it suits light and dark windows alike, with no seam inside it when the window scales. The window stays on its own layer, so the edge does not snap to a new pixel when a move ends. */
export const WINDOW_EDGE =
    'after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:border after:border-black/10 will-change-transform dark:after:border-white/10'

export const popName = (index: number): string => `${POP_TRANSITION}-${index}`

type Slide = { name: string; Demo: () => JSX.Element }

/** The demos, full screen. The current slide plays; the slides beside it are smaller, dim, and hold still. */
export default function DemoCarousel({
    slides,
    order,
    index,
    onSelect,
    onClose,
}: {
    slides: Slide[]
    /** Front to back. The slides layer in this order, so the windows keep it as they fly back to the stack. */
    order: number[]
    index: number
    onSelect: (index: number) => void
    onClose: () => void
}): JSX.Element {
    useEffect(() => {
        const keys = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose()
            if (event.key === 'ArrowLeft' && index > 0) onSelect(index - 1)
            if (event.key === 'ArrowRight' && index < slides.length - 1) onSelect(index + 1)
        }
        window.addEventListener('keydown', keys)
        return () => window.removeEventListener('keydown', keys)
    }, [index, slides.length, onSelect, onClose])

    return createPortal(
        <div
            role="dialog"
            aria-modal="true"
            data-scheme="primary"
            aria-label={`${slides[index].name} demo`}
            onClick={(event) => event.target === event.currentTarget && onClose()}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-black/50"
        >
            <div className="relative aspect-[8/5] w-[min(88vw,calc(82vh*8/5))]">
                {slides.map(({ name, Demo }, slide) => {
                    const offset = slide - index
                    const current = offset === 0
                    return (
                        <div
                            key={name}
                            aria-hidden={!current}
                            onClick={() => !current && onSelect(slide)}
                            style={
                                {
                                    transform: `translateX(calc(${offset} * (100% + 2rem))) scale(${
                                        current ? 1 : 0.85
                                    })`,
                                    zIndex: slides.length - order.indexOf(slide),
                                    viewTransitionName: popName(slide),
                                    viewTransitionClass: POP_TRANSITION,
                                } as CSSProperties
                            }
                            className={cn(
                                'absolute inset-0 overflow-hidden rounded-lg bg-primary shadow-xl transition-[transform,opacity,filter] duration-300 ease-out',
                                WINDOW_EDGE,
                                !current && 'cursor-pointer brightness-[0.7]',
                                Math.abs(offset) > 1 && 'pointer-events-none opacity-0'
                            )}
                        >
                            <DemoActive.Provider value={current}>
                                <Demo key={String(current)} />
                            </DemoActive.Provider>
                        </div>
                    )
                })}
                <Chip className="absolute left-1/2 top-full mt-4 -translate-x-1/2 border-0 shadow-sm">
                    {slides[index].name}
                </Chip>
            </div>
            <FloatingIconButton
                type="button"
                aria-label="Close"
                autoFocus
                onClick={onClose}
                icon={<IconX />}
                className="absolute right-4 top-4 z-10"
            />
            {index > 0 && (
                <FloatingIconButton
                    type="button"
                    aria-label="Previous demo"
                    onClick={() => onSelect(index - 1)}
                    icon={<IconArrowLeft />}
                    className="absolute left-4 top-1/2 -translate-y-1/2 z-10"
                />
            )}
            {index < slides.length - 1 && (
                <FloatingIconButton
                    type="button"
                    aria-label="Next demo"
                    onClick={() => onSelect(index + 1)}
                    icon={<IconArrowRight />}
                    className="absolute right-4 top-1/2 -translate-y-1/2 z-10"
                />
            )}
        </div>,
        document.body
    )
}
