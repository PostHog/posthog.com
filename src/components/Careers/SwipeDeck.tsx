import React, { useRef, useState } from 'react'
import { motionEasing, prefersReducedMotion, useIsomorphicLayoutEffect } from 'components/UI/utils'
import { cn } from '../../utils'

export type SwipeDirection = -1 | 1

const SWIPE_THRESHOLD = 80
const FLY_MS = 300

type SwipeDeckProps = {
    count: number
    active: number
    onActiveChange: (index: number) => void
    renderCard: (index: number) => React.ReactNode
    stack?: boolean
    className?: string
    children?: (fly: (direction: SwipeDirection) => void) => React.ReactNode
}

const layer = 'absolute inset-0'

const fadeFor = (dragX: number) => 1 - Math.min(Math.abs(dragX) / (SWIPE_THRESHOLD * 2), 0.6)

export const SwipeDeck = ({
    count,
    active,
    onActiveChange,
    renderCard,
    stack = false,
    className,
    children,
}: SwipeDeckProps) => {
    const [dragX, setDragX] = useState(0)
    const [dragging, setDragging] = useState(false)
    const [exiting, setExiting] = useState<number | null>(null)
    const start = useRef(0)
    const exitCard = useRef<HTMLDivElement>(null)
    const wrap = (index: number) => (index + count) % count

    const pendingFly = useRef<{ direction: SwipeDirection; from: number } | null>(null)
    const previous = useRef(active)
    const exitAnimation = useRef<Animation>()

    useIsomorphicLayoutEffect(() => {
        const leaving = previous.current
        previous.current = active
        if (leaving === active) return
        const { direction, from } = pendingFly.current ?? {
            direction: wrap(active - leaving) === 1 ? -1 : 1,
            from: 0,
        }
        pendingFly.current = null
        if (prefersReducedMotion()) return
        exitAnimation.current?.cancel()
        setExiting(leaving)
        requestAnimationFrame(() => {
            const animation = exitCard.current?.animate(
                stack
                    ? [
                          { transform: `translateX(${from}px) rotate(${from / 20}deg)`, opacity: fadeFor(from) },
                          { transform: `translateX(${from + direction * 80}px) rotate(${from / 20}deg)`, opacity: 0 },
                      ]
                    : [
                          { transform: `translateX(${from}px) rotate(${from / 20}deg)` },
                          { transform: `translateX(${direction * 150}%) rotate(${direction * 24}deg)`, opacity: 0.6 },
                      ],
                { duration: FLY_MS, easing: motionEasing, fill: 'forwards' }
            )
            if (!animation) return
            exitAnimation.current = animation
            animation.onfinish = () => setExiting(null)
        })
    }, [active])

    const fly = (direction: SwipeDirection, from = 0, next = wrap(active - direction)) => {
        setDragX(0)
        pendingFly.current = { direction, from }
        onActiveChange(next)
    }

    const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
        if (event.button !== 0 || (event.target as HTMLElement).closest('button, a')) return
        event.currentTarget.setPointerCapture(event.pointerId)
        start.current = event.clientX
        setDragging(true)
    }

    const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
        if (dragging) setDragX(event.clientX - start.current)
    }

    const onPointerUp = () => {
        if (!dragging) return
        setDragging(false)
        if (Math.abs(dragX) > SWIPE_THRESHOLD) fly(dragX < 0 ? -1 : 1, dragX, stack ? wrap(active + 1) : undefined)
        else setDragX(0)
    }

    const behind = wrap(active - (dragX > 0 ? 1 : -1))
    const progress = Math.min(Math.abs(dragX) / SWIPE_THRESHOLD, 1)
    const dragStyle: React.CSSProperties = {
        transform: `translateX(${dragX}px) rotate(${dragX / 20}deg)`,
        transition: dragging ? 'none' : `transform ${FLY_MS}ms ${motionEasing}`,
        cursor: dragging ? 'grabbing' : 'grab',
        ...(stack && { opacity: fadeFor(dragX) }),
    }

    return (
        <div
            className={cn('relative touch-pan-y', className)}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
        >
            {stack
                ? Array.from({ length: count }, (_, index) => {
                      const depth = wrap(index - active)
                      return (
                          <div
                              key={index}
                              className={layer}
                              aria-hidden={depth > 0}
                              style={{ zIndex: count - depth, ...(depth === 0 && dragStyle) }}
                          >
                              {renderCard(index)}
                          </div>
                      )
                  })
                : [
                      <div
                          key={behind}
                          className={layer}
                          aria-hidden="true"
                          style={{ transform: `scale(${0.92 + progress * 0.08})`, opacity: 0.5 + progress * 0.5 }}
                      >
                          {renderCard(behind)}
                      </div>,
                      <div key={active} className={layer} style={dragStyle}>
                          {renderCard(active)}
                      </div>,
                  ]}
            {exiting !== null && (
                <div
                    key="exit"
                    ref={exitCard}
                    className={cn(layer, 'pointer-events-none')}
                    style={{ zIndex: count + 1 }}
                >
                    {renderCard(exiting)}
                </div>
            )}
            {children?.(fly)}
        </div>
    )
}
