import React from 'react'
import { Card } from 'components/UI/Card'
import { Carousel } from 'components/UI/Carousel'
import { Emphasis } from 'components/UI/Emphasis'
import { colorText } from 'components/UI/colors'
import type { ColorName } from 'components/UI/colors'
import { SectionHeading } from 'components/Products/ReaderViewProduct/helpers'

const PAPERS: { masthead: string; topic: string; color: ColorName; headline: string; body: React.ReactNode }[] = [
    {
        masthead: 'The Data Times',
        topic: 'Privacy',
        color: 'blue',
        headline: 'It’s your data. Not ours. Obviously.',
        body: (
            <>
                Sadly not everyone agrees. You choose where it’s hosted, the code is open source, and{' '}
                <Emphasis color="blue">we never sell your data or train on it without permission.</Emphasis>
            </>
        ),
    },
    {
        masthead: 'Loud Shouty News',
        topic: 'Autocapture',
        color: 'green',
        headline: 'Autocapture? Auto on!',
        body: (
            <>
                Adding events by hand is a pain, so <Emphasis color="green">autocapture is on from day one.</Emphasis>{' '}
                Turning it off is silly, but you can.
            </>
        ),
    },
    {
        masthead: 'The Value Gazette',
        topic: 'Pricing',
        color: 'yellow',
        headline: 'Building should be fun, not expensive.',
        body: (
            <>
                <Emphasis color="yellow">Our pricing lets small teams start for free.</Emphasis> Low margins mean we
                never need to upsell you, and we’ve never raised prices.
            </>
        ),
    },
]

export default function OpinionPages(): JSX.Element {
    return (
        <>
            <SectionHeading lede="We have strong opinions about building products. Nobody else would print them, so we did.">
                The opinion pages
            </SectionHeading>
            <Carousel
                label="The opinion pages"
                peek
                arrows
                loop={false}
                align="center"
                dots={false}
                slideClassName="!basis-80 max-w-full"
            >
                {PAPERS.map(({ masthead, topic, color, headline, body }, index) => (
                    <div key={masthead} className={`relative h-full p-4 ${index % 2 ? 'rotate-1' : '-rotate-1'}`}>
                        {['rotate-2', 'rotate-1'].map((rotate) => (
                            <div
                                key={rotate}
                                aria-hidden
                                className={`absolute inset-4 origin-bottom-left ${rotate} border border-black bg-primary dark:border-primary`}
                            />
                        ))}
                        <Card.Root
                            appearance="solid"
                            className="relative h-full min-h-96 gap-0 rounded-none border-black bg-primary px-5 pt-3 pb-5 shadow-lg dark:border-primary"
                        >
                            <h3 className="m-0 text-center font-serif text-3xl font-normal leading-tight">
                                {masthead}
                            </h3>
                            <div className="mt-2 border-t-3 border-current" />
                            <div className="mt-0.5 flex items-center justify-between border-y border-current py-1 text-xs font-bold uppercase tracking-wider">
                                <span>No. {index + 1}</span>
                                <span className={colorText[color]}>{topic}</span>
                                <span>Free</span>
                            </div>
                            <p className="m-0 mt-4 text-3xl font-black uppercase leading-none tracking-tight">
                                {headline}
                            </p>
                            <p className="m-0 mt-4 font-serif text-base leading-snug first-letter:float-left first-letter:mr-1 first-letter:text-[2.7rem] first-letter:leading-none">
                                {body}
                            </p>
                        </Card.Root>
                    </div>
                ))}
            </Carousel>
        </>
    )
}
