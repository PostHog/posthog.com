import React from 'react'
import { WantedBoard } from 'components/Careers/CareersHero'
import { Button } from 'components/UI/Button'

const posterCrop = (area: string) =>
    `https://res.cloudinary.com/dmukukwp6/image/upload/a_-2/c_crop,${area}/q_auto,f_auto/poster_weird_and_wonderful_19838e72dc.png`
const WANTED_LETTERING_URL = posterCrop('x_54,y_55,w_464,h_126')
const REWARD_LETTERING_URL = posterCrop('x_72,y_630,w_430,h_96')
const COWBOY_HOG_SHADOW_URL = 'https://res.cloudinary.com/dmukukwp6/image/upload/cowboy_hog_shadow_458618caa9.svg'

const INK_WIDTH = 3

const bulletHoles = [
    { id: 0, x: 34, y: 93, rotation: 40, size: 28 },
    { id: 1, x: 94, y: 82, rotation: 25, size: 36 },
    { id: 2, x: 46, y: 7, rotation: 5, size: 26 },
]

const tornPaper = (inset: number) => {
    const near = `${inset}px`
    const far = `calc(100% - ${inset}px)`
    const half = 6 + inset
    const depth = 8 + inset * 1.5
    return `polygon(${[
        `${near} ${near}`,
        `calc(82% - ${half}px) ${near}`,
        `82% ${depth}px`,
        `calc(82% + ${half + 2}px) ${near}`,
        `${far} ${near}`,
        `${far} calc(64% - ${half}px)`,
        `calc(100% - ${depth}px) 64%`,
        `${far} calc(64% + ${half + 3}px)`,
        `${far} ${far}`,
        `calc(27% + ${half + 1}px) ${far}`,
        `27% calc(100% - ${depth}px)`,
        `calc(27% - ${half}px) ${far}`,
        `${near} ${far}`,
        `${near} calc(38% + ${half + 3}px)`,
        `${depth}px 38%`,
        `${near} calc(38% - ${half}px)`,
    ].join(', ')})`
}

const NailHole = ({ className }: { className: string }) => (
    <span className={`absolute top-3 size-2.5 rounded-full border-2 border-current ${className}`} />
)

const Mugshot = () => (
    <div className="aspect-[4/3] w-full overflow-hidden rounded-[3px] border-2 border-current bg-[#C7B5A0]">
        <img
            src={COWBOY_HOG_SHADOW_URL}
            alt=""
            width={1000}
            height={1040}
            draggable={false}
            className="pointer-events-none block size-full object-contain"
        />
    </div>
)

const Poster = () => (
    <div className="relative w-64 shrink-0 rotate-2 text-[#330500] @4xl:w-72">
        <div className="absolute inset-0 bg-current" style={{ clipPath: tornPaper(0) }} />
        <div className="absolute inset-0 bg-[#F5E9D2]" style={{ clipPath: tornPaper(INK_WIDTH) }} />
        <NailHole className="left-3" />
        <NailHole className="right-3" />
        <div className="relative flex flex-col items-center gap-4 px-7 py-7">
            <img
                src={WANTED_LETTERING_URL}
                alt="Wanted"
                width={464}
                height={126}
                draggable={false}
                className="pointer-events-none h-auto w-48"
            />
            <Mugshot />
            <img
                src={REWARD_LETTERING_URL}
                alt=""
                width={430}
                height={96}
                draggable={false}
                className="pointer-events-none h-auto w-full"
            />
        </div>
    </div>
)

const PosterNote = () => (
    <div
        aria-hidden
        className="pointer-events-none absolute bottom-6 right-full mr-4 hidden items-end gap-2 text-black @4xl:flex dark:text-white"
    >
        <span className="-rotate-6 whitespace-nowrap text-4xl leading-none [font-family:'Reenie_Beanie',cursive]">
            Could be you
        </span>
        <svg
            viewBox="0 0 64 48"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="mb-1 h-12 w-16 opacity-75"
        >
            <path d="M3 37C24 48 47 38 58 10" />
            <path d="M44 17C49 15 54 12 59 8C60 14 61 19 63 25" />
        </svg>
    </div>
)

type JobHeroProps = {
    title: string
    facts: { label: string; value?: string }[]
    onApply: () => void
}

export default function JobHero({ title, facts, onApply }: JobHeroProps) {
    return (
        <WantedBoard initialBulletHoles={bulletHoles}>
            <div className="relative px-4 @md:px-6 @lg:px-8 @xl:px-12 @2xl:px-16 @3xl:px-20">
                <div className="mx-auto flex max-w-5xl items-center justify-between gap-10 py-12 @2xl:py-10">
                    <div className="relative z-10 min-w-0 flex-1 text-black dark:text-white">
                        <h1 className="m-0 text-balance text-3xl font-bold leading-tight text-current @4xl:text-4xl">
                            {title}
                        </h1>
                        <dl className="m-0 mt-5 flex flex-wrap gap-x-8 gap-y-3">
                            {facts.map(({ label, value }) => (
                                <div key={label}>
                                    <dt className="text-13 font-normal opacity-80">{label}</dt>
                                    <dd className="m-0 text-15 font-semibold">{value}</dd>
                                </div>
                            ))}
                        </dl>
                        <Button variant="primary" size="lg" onClick={onApply} className="mt-7">
                            Apply
                        </Button>
                    </div>
                    <div className="relative hidden @2xl:block">
                        <PosterNote />
                        <Poster />
                    </div>
                </div>
            </div>
        </WantedBoard>
    )
}
