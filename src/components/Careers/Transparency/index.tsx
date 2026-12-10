import React from 'react'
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

const Cards = () => {
    return (
        <div className="mb-16 mt-4 grid gap-6 text-left @2xl:grid-cols-3">
            {tiles.map(({ title, hog, body }) => (
                <div key={title} className="pt-24">
                    <div className="relative h-full">
                        <img
                            src={hog}
                            alt=""
                            draggable={false}
                            className="pointer-events-none absolute bottom-full left-1/2 z-10 h-36 w-auto -translate-x-1/2 translate-y-10 select-none"
                        />
                        <Card.Root
                            appearance="glass"
                            padding="lg"
                            className="careers-hog-cutout h-full"
                            style={{ '--hog': `url(${hog})` } as React.CSSProperties}
                        >
                            <h3 className="mb-2 mt-0 text-xl">{title}</h3>
                            <p className="m-0 text-base">{body}</p>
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
            <div className="mt-12 pt-12 @4xl:pt-0">
                <h2 className="mb-3 mt-0 flex items-end gap-2 pr-24 text-2xl @3xl:text-4xl @4xl:pr-0">
                    <span className="min-w-0">
                        Even more <Emphasis color="corn-blue">transparent</Emphasis> than this image
                    </span>
                    <span className="relative shrink-0 self-start @4xl:self-auto">
                        <svg
                            viewBox="0 0 120 60"
                            className="w-12 -scale-y-100 text-secondary @4xl:w-20 @4xl:translate-y-2 @4xl:scale-y-100"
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
                        <img
                            src={nothing}
                            alt=""
                            width={37}
                            height={37}
                            draggable={false}
                            className="absolute bottom-full left-full z-20 mb-2 size-20 max-w-none @4xl:bottom-auto @4xl:top-full @4xl:mb-0 @4xl:mt-11 @4xl:size-24 select-none opacity-0 transition-opacity duration-300 hover:opacity-100"
                        />
                    </span>
                </h2>
                <h4 className="mb-0 mt-0 max-w-xl text-lg font-medium leading-tight opacity-70">
                    We're open-source and fully remote. In order to enable teams to make great decisions, we share as
                    much information as we can. This includes:
                </h4>
            </div>

            <Cards />
        </section>
    )
}
