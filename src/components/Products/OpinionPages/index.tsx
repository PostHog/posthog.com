import React, { useEffect, useRef, useState } from 'react'
import { useCurrentProduct } from 'components/Products/ProductRedesign/context'
import { SectionHeading } from 'components/Products/ReaderViewProduct/helpers'
import { cn } from '../../../utils'
import CloudinaryImage from 'components/CloudinaryImage'

/**
 * The papers, in the order they show on the site. Each has its art and the box its headline fills, in
 * percent of the paper.
 */
const PAPERS = [
    {
        art: 'https://res.cloudinary.com/dmukukwp6/image/upload/unbiased_c843acb526.svg',
        box: { left: 8, top: 16, width: 84, height: 44 },
        className: 'flex items-center justify-center text-center text-white underline leading-[1.3]',
    },
    {
        art: 'https://res.cloudinary.com/dmukukwp6/image/upload/news_8b26e26b40.svg',
        box: { left: 8, top: 15, width: 84, height: 37 },
        className: 'text-center underline leading-[1.3]',
    },
    {
        art: 'https://res.cloudinary.com/dmukukwp6/image/upload/loud_ad0f42f198.svg',
        box: { left: 7, top: 18, width: 86, height: 54 },
        className: 'uppercase leading-[1.5]',
        ruled: true,
    },
    {
        art: 'https://res.cloudinary.com/dmukukwp6/image/upload/facts_93eda60488.svg',
        box: { left: 10, top: 19, width: 84, height: 38 },
        className: 'leading-[1.3]',
    },
    {
        art: 'https://res.cloudinary.com/dmukukwp6/image/upload/white_paper_272808b5b6.svg',
        box: { left: 8, top: 30, width: 86, height: 52 },
        className: 'leading-[1.2]',
    },
    {
        art: 'https://res.cloudinary.com/dmukukwp6/image/upload/biased_126002178f.svg',
        box: { left: 14, top: 19, width: 75, height: 44 },
        className: 'leading-[1.25]',
    },
]

/**
 * The largest headline size, in `cqw`, that fits the box. The box and the text both scale with the
 * paper, so the fit holds at any width.
 */
function fitSize(element: HTMLElement): number {
    let low = 1
    let high = 40
    while (high - low > 0.1) {
        const size = (low + high) / 2
        element.style.fontSize = `${size}cqw`
        const overflows = element.scrollHeight > element.clientHeight || element.scrollWidth > element.clientWidth
        if (overflows) high = size
        else low = size
    }
    element.style.fontSize = `${low}cqw`
    return low
}

function Paper({ paper, headline }: { paper: (typeof PAPERS)[number]; headline: string }): JSX.Element {
    const { art, box, className, ruled } = paper
    const headlineRef = useRef<HTMLParagraphElement>(null)
    const [size, setSize] = useState<number>()

    useEffect(() => {
        const element = headlineRef.current
        if (!element) return
        const fit = () => {
            if (element.clientWidth) setSize(fitSize(element))
        }
        const observer = new ResizeObserver(fit)
        observer.observe(element)
        document.fonts.ready.then(fit)
        return () => observer.disconnect()
    }, [headline])

    return (
        <div className="@container relative">
            <CloudinaryImage
                src={art as `https://res.cloudinary.com/${string}`}
                alt={headline}
                draggable={false}
                loading="lazy"
                className="w-full align-top"
                imgClassName="block h-auto w-full"
            />
            <p
                ref={headlineRef}
                aria-hidden="true"
                className={cn(
                    'absolute m-0 overflow-hidden font-bold tracking-tight text-black decoration-[0.07em] underline-offset-[0.14em]',
                    !size && 'invisible',
                    className
                )}
                style={{
                    left: `${box.left}%`,
                    top: `${box.top}%`,
                    width: `${box.width}%`,
                    height: `${box.height}%`,
                    fontSize: size && `${size}cqw`,
                }}
            >
                {ruled ? (
                    // Rules a line under each line of text, the way the art's headline is ruled.
                    <span className="block bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_1.42em,currentColor_1.42em,currentColor_1.5em)]">
                        {/* Keeps the first line clear of the blue box in the art. */}
                        <span aria-hidden="true" className="float-right h-[1.5em] w-[40%]" />
                        {headline}
                    </span>
                ) : (
                    headline
                )}
            </p>
        </div>
    )
}

const TILTS = ['-rotate-3', 'rotate-2', '-rotate-1', 'rotate-3', '-rotate-2', 'rotate-1']

export default function OpinionPages(): JSX.Element | null {
    const opinions: string[] | undefined = useCurrentProduct()?.opinions
    if (!opinions?.length) return null
    const papers = opinions.slice(0, PAPERS.length)
    return (
        <>
            <SectionHeading
                className="[&>p]:max-w-none"
                lede="We have strong opinions about building products. Nobody else would print them, so we did."
            >
                The opinion pages
            </SectionHeading>
            <div className="@container cursor-default">
                <div className="grid grid-cols-3 gap-4 py-4 @3xl:flex @3xl:gap-0">
                    {papers.map((headline, index) => (
                        <div
                            key={headline}
                            className={cn(
                                'relative min-w-0 transition-transform duration-200 ease-out hover:z-10 hover:-translate-y-2 hover:rotate-0 @3xl:flex-1 @3xl:[&:not(:first-child)]:-ml-[2%]',
                                TILTS[index]
                            )}
                        >
                            <Paper paper={PAPERS[index]} headline={headline} />
                        </div>
                    ))}
                </div>
            </div>
        </>
    )
}
