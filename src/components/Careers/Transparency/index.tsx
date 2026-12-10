import React, { useEffect, useRef } from 'react'
import { Emphasis } from 'components/UI/Emphasis'
import { Card } from 'components/UI/Card'
import chartHog from 'hoggies/chart.png'
import moneyHog from 'hoggies/money.png'
import surveyHog from 'hoggies/survey.png'
import './styles.css'

const nothing = 'https://res.cloudinary.com/dmukukwp6/image/upload/nothing_febf783c7d.svg'

const tiles = [
    {
        title: 'Board meetings',
        hog: chartHog,
        body: "We share slides from each board meeting internally. When everyone knows the direction we're headed and the obstacles we face, they can decide where their time is best spent.",
    },
    {
        title: 'Fundraising & finances',
        hog: moneyHog,
        body: "We keep our team informed about fundraising during the process and share a monthly report covering revenue, runway, and more. It's nice when you can see your hard work paying off (literally).",
    },
    {
        title: 'Constructive feedback',
        hog: surveyHog,
        body: 'Transparency is a two-way street. We encourage individual feedback and run regular 360-degree group sessions during small team off-sites, so everyone can improve.',
    },
]

const REVEAL_EASING = 0.08
const HIDDEN = -1e5
const FADE_START_RATIO = 0.5
const FADE_FULL_RATIO = 0.2

const TileContent = ({ title, body }: Pick<(typeof tiles)[number], 'title' | 'body'>) => (
    <>
        <h3 className="mb-2 mt-0 text-xl">{title}</h3>
        <p className="m-0 text-base">{body}</p>
    </>
)

const RevealCards = () => {
    const grid = useRef<HTMLDivElement>(null)
    const layers = useRef<(HTMLDivElement | null)[]>([])
    const target = useRef({ x: HIDDEN, y: HIDDEN })
    const current = useRef({ x: HIDDEN, y: HIDDEN })
    const frame = useRef<number>()

    const paint = () => {
        const { x: tx, y: ty } = target.current
        const point = current.current
        if (point.x === HIDDEN) Object.assign(point, target.current)
        point.x += (tx - point.x) * REVEAL_EASING
        point.y += (ty - point.y) * REVEAL_EASING
        const visible = layers.current.filter((layer): layer is HTMLDivElement => !!layer)
        const rects = visible.map((layer) => layer.getBoundingClientRect())
        visible.forEach((layer, index) => {
            layer.style.setProperty('--x', `${point.x - rects[index].left}px`)
            layer.style.setProperty('--y', `${point.y - rects[index].top}px`)
        })
        frame.current = Math.abs(tx - point.x) + Math.abs(ty - point.y) > 0.5 ? requestAnimationFrame(paint) : undefined
    }

    const follow = (x: number, y: number) => {
        target.current = { x, y }
        if (frame.current === undefined) frame.current = requestAnimationFrame(paint)
    }

    useEffect(() => {
        const setNearness = (nearness: number) => grid.current?.style.setProperty('--nearness', nearness.toFixed(3))
        const onPointerMove = (event: PointerEvent) => {
            if (event.pointerType !== 'mouse' || (!event.movementX && !event.movementY) || !grid.current) return
            const rect = grid.current.getBoundingClientRect()
            const dx = Math.max(rect.left - event.clientX, 0, event.clientX - rect.right)
            const dy = Math.max(rect.top - event.clientY, 0, event.clientY - rect.bottom)
            const start = window.innerHeight * FADE_START_RATIO
            const full = window.innerHeight * FADE_FULL_RATIO
            const nearness = Math.min(1, Math.max(0, (start - Math.hypot(dx, dy)) / (start - full)))
            setNearness(nearness)
            if (nearness > 0) follow(event.clientX, event.clientY)
        }
        const onScroll = (event: Event) => {
            if ((event.target as Node).contains(grid.current)) setNearness(0)
        }
        window.addEventListener('pointermove', onPointerMove, { passive: true })
        window.addEventListener('scroll', onScroll, { capture: true, passive: true })
        return () => {
            window.removeEventListener('pointermove', onPointerMove)
            window.removeEventListener('scroll', onScroll, { capture: true })
            cancelAnimationFrame(frame.current ?? 0)
        }
    }, [])

    return (
        <div ref={grid} className="careers-reveal-cards mb-16 mt-4 grid gap-6 text-left @2xl:grid-cols-3">
            {tiles.map(({ title, hog, body }, index) => (
                <div key={title} className="pt-24">
                    <div className="relative h-full">
                        <div className="pointer-events-none absolute bottom-full left-1/2 z-10 h-36 -translate-x-1/2 translate-y-10 select-none">
                            <div
                                ref={(element) => (layers.current[index * 3 + 1] = element)}
                                className="careers-revealed h-full"
                            >
                                <img src={hog} alt="" draggable={false} className="h-full w-auto" />
                            </div>
                            <div aria-hidden="true" className="careers-ghost absolute inset-0">
                                <img src={hog} alt="" draggable={false} className="h-full w-auto" />
                            </div>
                        </div>
                        <Card.Root
                            appearance="glass"
                            padding="lg"
                            className="careers-hog-cutout h-full"
                            style={{ '--hog': `url(${hog})` } as React.CSSProperties}
                        >
                            <div
                                ref={(element) => (layers.current[index * 3 + 2] = element)}
                                aria-hidden="true"
                                className="careers-revealed careers-card-surface"
                            />
                            <div className="relative">
                                <div
                                    ref={(element) => (layers.current[index * 3] = element)}
                                    className="careers-revealed"
                                >
                                    <TileContent title={title} body={body} />
                                </div>
                                <div aria-hidden="true" className="careers-ghost absolute inset-0">
                                    <TileContent title={title} body={body} />
                                </div>
                            </div>
                        </Card.Root>
                    </div>
                </div>
            ))}
        </div>
    )
}

export const Transparency = () => {
    return (
        <section id="transparency" className="@container careers-transparency">
            <div className="mt-12 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 @3xl:gap-x-8">
                <div>
                    <h2 className="mb-3 mt-0 flex items-end gap-2 text-2xl @3xl:text-4xl">
                        <span className="min-w-0">
                            Even more <Emphasis color="corn-blue">transparent</Emphasis> than this image
                        </span>
                        <svg
                            viewBox="0 0 120 60"
                            className="w-10 shrink-0 translate-y-2 text-secondary @3xl:w-20"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="M4 14C30 2 62 4 80 22S102 46 112 48" />
                            <path d="M97 49L113 48L106 34" />
                        </svg>
                    </h2>
                    <h4 className="mb-0 mt-0 max-w-2xl text-lg font-medium leading-tight opacity-70">
                        We're open-source and fully remote. In order to enable teams to make great decisions, we share
                        as much information as we can. This includes:
                    </h4>
                </div>
                <img
                    src={nothing}
                    alt=""
                    width={37}
                    height={37}
                    draggable={false}
                    className="pointer-events-none size-20 select-none opacity-0 @3xl:size-36"
                />
            </div>

            <RevealCards />
        </section>
    )
}
