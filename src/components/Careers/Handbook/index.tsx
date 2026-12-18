import React, { useEffect, useRef } from 'react'
import { IconArrowRight } from '@posthog/icons'
import Link from 'components/Link'
import { ButtonLink } from 'components/UI/Button'
import { Emphasis } from 'components/UI/Emphasis'
import { prefersReducedMotion } from 'components/UI/utils'
import { handbookSidebar } from '../../../navs'
import './styles.css'

const CLOUDINARY = 'https://res.cloudinary.com/dmukukwp6/image/upload'
const handbookCover = `${CLOUDINARY}/posthog_handbook_3d07e9b246.svg`
const sweaterHog = `${CLOUDINARY}/c_limit,w_400,q_auto,f_auto/hog_severance_helly_e877faf65b.png`
const balloonHog = `${CLOUDINARY}/c_limit,w_400,q_auto,f_auto/hog_severance_balloons_b30868f587.png`
const cloudSmall = `${CLOUDINARY}/cloud_1_6ec7ea72d6.svg`
const cloudLarge = `${CLOUDINARY}/cloud_2_553c4f548d.svg`

const skyObjects = [
    { src: cloudLarge, depth: 2.2, className: 'left-[10%] top-[24%] z-20 w-[22%]' },
    { src: cloudSmall, depth: 0.4, className: 'right-[15%] top-[1%] w-[15%]' },
    { src: cloudSmall, depth: 1.5, className: 'right-[3%] top-[44%] z-20 w-[12%]' },
]

const HandbookSky = () => (
    <>
        {skyObjects.map(({ src, depth, className }) => (
            <span
                key={className}
                data-parallax-depth={depth}
                className={`pointer-events-none absolute will-change-[translate] ${className}`}
            >
                <img src={src} alt="" className="block w-full" />
            </span>
        ))}
    </>
)

const CHAPTER_PREVIEW_COUNT = 5

type Chapter = { name: string; url: string }

const chapters = (handbookSidebar.find((section) => section.name === 'Chapters')?.children ?? [])
    .filter((chapter): chapter is Chapter => Boolean(chapter.url))
    .slice(0, CHAPTER_PREVIEW_COUNT)
    .map(({ name, url }) => {
        const [, number = '', title = name] = name.match(/^(\d+)\.\s*(.*)$/) ?? []
        return { number, title, url }
    })

const PARALLAX_MAX_X = 16
const PARALLAX_MAX_Y = 10
const PARALLAX_EASE = 0.08
const PARALLAX_SETTLED = 0.05

const clampUnit = (value: number) => Math.max(-1, Math.min(1, value))

const useMouseParallax = () => {
    const ref = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const stage = ref.current
        if (!stage || prefersReducedMotion()) return

        const layers = Array.from(stage.querySelectorAll<HTMLElement>('[data-parallax-depth]')).map((element) => ({
            element,
            depth: Number(element.dataset.parallaxDepth),
        }))
        const target = { x: 0, y: 0 }
        const current = { x: 0, y: 0 }
        let frame = 0

        const step = () => {
            current.x += (target.x - current.x) * PARALLAX_EASE
            current.y += (target.y - current.y) * PARALLAX_EASE
            layers.forEach(({ element, depth }) => {
                element.style.translate = `${current.x * depth}px ${current.y * depth}px`
            })
            const settled =
                Math.abs(target.x - current.x) < PARALLAX_SETTLED && Math.abs(target.y - current.y) < PARALLAX_SETTLED
            frame = settled ? 0 : requestAnimationFrame(step)
        }

        const onPointerMove = (event: PointerEvent) => {
            const rect = stage.getBoundingClientRect()
            const offsetX = (event.clientX - (rect.left + rect.width / 2)) / (window.innerWidth / 2)
            const offsetY = (event.clientY - (rect.top + rect.height / 2)) / (window.innerHeight / 2)
            target.x = -clampUnit(offsetX) * PARALLAX_MAX_X
            target.y = -clampUnit(offsetY) * PARALLAX_MAX_Y
            if (!frame) frame = requestAnimationFrame(step)
        }

        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                window.addEventListener('pointermove', onPointerMove)
            } else {
                window.removeEventListener('pointermove', onPointerMove)
            }
        })
        observer.observe(stage)

        return () => {
            observer.disconnect()
            window.removeEventListener('pointermove', onPointerMove)
            cancelAnimationFrame(frame)
        }
    }, [])

    return ref
}

const HandbookBook = () => (
    <Link
        to="/handbook"
        state={{ newWindow: true }}
        aria-label="Read the handbook"
        className="absolute bottom-[10%] left-1/2 z-10 w-1/2 -translate-x-1/2"
    >
        <span data-parallax-depth={1} className="block will-change-[translate]">
            <span className="careers-handbook-drift block">
                <img src={handbookCover} alt="" className="careers-handbook-cover block w-full" />
            </span>
        </span>
    </Link>
)

const HandbookStage = () => {
    const stageRef = useMouseParallax()
    return (
        <div ref={stageRef} className="relative aspect-[4/3] w-full @3xl:col-start-1 @3xl:row-start-1">
            <HandbookSky />
            <HandbookBook />
            <img src={sweaterHog} alt="" className="absolute bottom-0 left-0 z-10 w-[23%]" />
            <img src={balloonHog} alt="" className="pointer-events-none absolute bottom-0 right-0 z-10 w-[29%]" />
        </div>
    )
}

const CompanyHandbook: React.FC = () => (
    <section id="handbook" className="@container not-prose pb-12">
        <div className="grid items-end gap-x-12 gap-y-6 @3xl:grid-cols-[minmax(0,36rem)_minmax(0,1fr)]">
            <div className="flex flex-col items-start gap-4 @3xl:col-start-2 @3xl:row-start-1 @3xl:self-center">
                <h2 className="m-0 text-4xl font-bold leading-tight">
                    Hungry for <Emphasis color="blue">more?</Emphasis>
                </h2>
                <p className="m-0 max-w-xl text-lg text-secondary">
                    Our{' '}
                    <Link to="/handbook" state={{ newWindow: true }} className="text-primary underline">
                        company handbook
                    </Link>{' '}
                    is public. Read how we set pay, run small teams, and decide what to build, plus the lore behind our
                    inside jokes.
                </p>
                <ol className="m-0 w-full max-w-xl list-none divide-y divide-primary border-y border-primary p-0">
                    {chapters.map(({ number, title, url }) => (
                        <li key={url}>
                            <Link
                                to={url}
                                state={{ newWindow: true }}
                                className="group flex items-center gap-3 py-2 text-primary hover:text-primary"
                            >
                                <span className="w-6 shrink-0 font-code text-sm tabular-nums text-secondary">
                                    {number.padStart(2, '0')}
                                </span>
                                <span className="min-w-0 flex-1 font-semibold group-hover:underline">{title}</span>
                                <IconArrowRight className="size-4 shrink-0 text-secondary opacity-0 transition-[opacity,transform] group-hover:translate-x-0.5 group-hover:opacity-100" />
                            </Link>
                        </li>
                    ))}
                </ol>
                <ButtonLink to="/handbook" state={{ newWindow: true }}>
                    See the full handbook
                </ButtonLink>
            </div>
            <HandbookStage />
        </div>
    </section>
)

export default CompanyHandbook
