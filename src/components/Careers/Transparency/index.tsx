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

const FOCUS_BUFFER_RATIO = 0.03
const FADE_RANGE_RATIO = 0.15

const FadingCards = () => {
    const cards = useRef<(HTMLDivElement | null)[]>([])

    useEffect(() => {
        const update = () => {
            const viewport = cards.current[0]?.closest('[data-radix-scroll-area-viewport]')
            const { top, height } = viewport?.getBoundingClientRect() ?? { top: 0, height: window.innerHeight }
            const viewportCenter = top + height / 2
            const buffer = height * FOCUS_BUFFER_RATIO
            const range = height * FADE_RANGE_RATIO
            cards.current.forEach((card) => {
                if (!card) return
                const rect = card.getBoundingClientRect()
                const offset = Math.abs(rect.top + rect.height / 2 - viewportCenter)
                const nearness = Math.min(1, Math.max(0, (offset - buffer) / range))
                card.style.setProperty('--nearness', nearness.toFixed(3))
            })
        }
        update()
        window.addEventListener('scroll', update, { capture: true, passive: true })
        window.addEventListener('resize', update)
        return () => {
            window.removeEventListener('scroll', update, { capture: true })
            window.removeEventListener('resize', update)
        }
    }, [])

    return (
        <div className="careers-fading-cards mb-16 mt-4 grid gap-6 text-left @2xl:grid-cols-3">
            {tiles.map(({ title, hog, body }, index) => (
                <div key={title} className="pt-24">
                    <div ref={(element) => (cards.current[index] = element)} className="relative h-full">
                        <img
                            src={hog}
                            alt=""
                            draggable={false}
                            className="pointer-events-none absolute bottom-full left-1/2 z-10 h-36 w-auto -translate-x-1/2 translate-y-10 select-none careers-ghost"
                        />
                        <Card.Root
                            appearance="glass"
                            padding="lg"
                            className="careers-hog-cutout h-full"
                            style={{ '--hog': `url(${hog})` } as React.CSSProperties}
                        >
                            <div className="careers-ghost">
                                <h3 className="mb-2 mt-0 text-xl">{title}</h3>
                                <p className="m-0 text-base">{body}</p>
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

            <FadingCards />
        </section>
    )
}
