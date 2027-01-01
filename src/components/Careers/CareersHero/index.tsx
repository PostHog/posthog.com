import React, { useEffect, useRef, useState } from 'react'
import { motionEasing, prefersReducedMotion, useId } from 'components/UI/utils'
import { Logo } from '@posthog/brand/logo'

const POSTER_URL = 'https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto,w_480'
const CURSOR_URL = 'https://res.cloudinary.com/dmukukwp6/image/upload'
const REVOLVER_IMAGES = {
    rest: ['revolver_rest_32_1d579c0872.png', 'revolver_rest_64_8326a018b2.png'],
    kick: ['revolver_kick_32_d98eaabc64.png', 'revolver_kick_64_e2c3ad5ad0.png'],
}
const MUZZLE_X = 2
const MUZZLE_Y = 3
const revolverCursor = ([small, large]: string[]) =>
    `image-set(url("${CURSOR_URL}/${small}") 1x, url("${CURSOR_URL}/${large}") 2x) ${MUZZLE_X} ${MUZZLE_Y}, crosshair`
const REVOLVER_CURSORS = {
    rest: revolverCursor(REVOLVER_IMAGES.rest),
    kick: revolverCursor(REVOLVER_IMAGES.kick),
}
const KICK_MS = 90
const CYLINDER_OFFSET_X = 10
const CYLINDER_OFFSET_Y = 11

const MAX_BULLET_HOLES = 40

const MIN_HOLE_SIZE = 22
const MAX_HOLE_SIZE = 48

type BulletHole = { id: number; x: number; y: number; rotation: number; size: number }

const careersBulletHoles: BulletHole[] = [
    { id: 0, x: 31, y: 63, rotation: 40, size: 40 },
    { id: 1, x: 66, y: 34, rotation: 25, size: 34 },
    { id: 2, x: 88, y: 76, rotation: 5, size: 28 },
]

const impact = (el: SVGSVGElement | null) => {
    if (!el || prefersReducedMotion()) return
    el.animate(
        [
            { scale: 2.6, opacity: 0 },
            { scale: 0.8, opacity: 1, offset: 0.4 },
            { scale: 1, opacity: 1 },
        ],
        { duration: 280, easing: motionEasing }
    )
}

const PARTICLE_COUNT = 12
const MIN_PARTICLE_SIZE = 2
const MAX_PARTICLE_SIZE = 6

const particleColors = ['bg-[#9A9E85] dark:bg-black/40', 'bg-black', 'bg-[#B9BDA5] dark:bg-white/20']

const GRAVITY = 1400
const FRAME_SAMPLES = 16

type Throw = { duration: number; velocityX: number; velocityY: number; spin: number }

const toss = (el: HTMLSpanElement, { duration, velocityX, velocityY, spin }: Throw) => {
    const frames = Array.from({ length: FRAME_SAMPLES + 1 }, (_, index) => {
        const progress = index / FRAME_SAMPLES
        const time = progress * duration
        const x = velocityX * time
        const y = velocityY * time + 0.5 * GRAVITY * time * time
        return {
            translate: `calc(-50% + ${x}px) calc(-50% + ${y}px)`,
            rotate: `${spin * time}deg`,
            opacity: progress < 0.7 ? 1 : 1 - (progress - 0.7) / 0.3,
        }
    })
    el.animate(frames, { duration: duration * 1000, easing: 'linear', fill: 'forwards' })
}

const spray = (el: HTMLSpanElement | null) => {
    if (!el || prefersReducedMotion()) return
    const size = `${MIN_PARTICLE_SIZE + Math.random() * (MAX_PARTICLE_SIZE - MIN_PARTICLE_SIZE)}px`
    el.style.width = size
    el.style.height = size
    toss(el, {
        duration: 0.6 + Math.random() * 0.3,
        velocityX: (Math.random() - 0.5) * 260,
        velocityY: -(120 + Math.random() * 220),
        spin: (Math.random() - 0.5) * 900,
    })
}

const eject = (el: HTMLSpanElement | null) => {
    if (!el || prefersReducedMotion()) return
    toss(el, {
        duration: 0.7,
        velocityX: 90 + Math.random() * 60,
        velocityY: -(220 + Math.random() * 80),
        spin: 700 + Math.random() * 400,
    })
}

const BoardBackground = () => {
    const patternId = `careers-board-${useId().replace(/:/g, '')}`
    return (
        <svg className="absolute inset-0 size-full" aria-hidden="true">
            <defs>
                <pattern id={patternId} x="-64" width="640" height="440" patternUnits="userSpaceOnUse">
                    <rect width="640" height="440" className="fill-[#ACB097] dark:fill-white/[0.04]" />
                    <g className="fill-[#9A9E85] dark:fill-black/25">
                        <rect x="0" y="0" width="3" height="440" />
                        <rect x="128" y="0" width="3" height="440" />
                        <rect x="262" y="0" width="3" height="440" />
                        <rect x="391" y="0" width="3" height="440" />
                        <rect x="522" y="0" width="3" height="440" />
                        <rect x="0" y="214" width="128" height="3" />
                        <rect x="131" y="96" width="131" height="3" />
                        <rect x="265" y="318" width="126" height="3" />
                        <rect x="394" y="148" width="128" height="3" />
                        <rect x="525" y="262" width="115" height="3" />
                    </g>
                    <g className="fill-[#B9BDA5] dark:fill-white/[0.07]">
                        <rect x="3" y="0" width="1" height="440" />
                        <rect x="131" y="0" width="1" height="440" />
                        <rect x="265" y="0" width="1" height="440" />
                        <rect x="394" y="0" width="1" height="440" />
                        <rect x="525" y="0" width="1" height="440" />
                    </g>
                </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#${patternId})`} />
        </svg>
    )
}

const WALK_MS = 3600
const FIRST_ARRIVAL_DELAY_MS = 1000
const HOLD_MS = 10000
const HIDDEN_MS = 30000
const TURN_MS = 700
const STROLL_MS = WALK_MS * 2 + HOLD_MS + HIDDEN_MS
const STEPS_PER_WALK = 6
const STEP_BOB = 2
const FAR_SCALE = 0.55
const NEAR_SCALE = 1.15
const WALK_SAMPLES = 48

const walkFrames = (startMs: number, direction: 'toward' | 'away'): Keyframe[] =>
    Array.from({ length: WALK_SAMPLES + 1 }, (_, index) => {
        const time = index / WALK_SAMPLES
        const arriving = direction === 'toward'
        const travel = arriving ? Math.sin((time * Math.PI) / 2) : 1 - Math.cos((time * Math.PI) / 2)
        const nearness = arriving ? travel : 1 - travel
        const bob = (STEP_BOB * (1 - Math.cos(2 * Math.PI * STEPS_PER_WALK * time))) / 2
        const turn = Math.min(1, (time * WALK_MS) / TURN_MS)
        const facing = arriving ? 1 : Math.cos(turn * Math.PI)
        const scale = FAR_SCALE + (NEAR_SCALE - FAR_SCALE) * nearness
        return {
            offset: (startMs + time * WALK_MS) / STROLL_MS,
            translate: `0 ${Math.max(0, 100 * (1 - nearness) - bob)}%`,
            scale: `${facing * scale} ${scale}`,
        }
    })

const strollFrames: Keyframe[] = [
    ...walkFrames(0, 'toward'),
    ...walkFrames(WALK_MS + HOLD_MS, 'away'),
    { offset: 1, translate: '0 100%', scale: `${-FAR_SCALE} ${FAR_SCALE}` },
]

const stroll = (el: SVGSVGElement | null) => {
    if (!el) return
    if (prefersReducedMotion()) {
        el.style.translate = ''
        return
    }
    el.animate(strollFrames, {
        duration: STROLL_MS,
        delay: FIRST_ARRIVAL_DELAY_MS,
        iterations: Infinity,
        fill: 'backwards',
    })
}

const Silhouette = () => (
    <div className="pointer-events-none absolute bottom-0 left-[20%] hidden @3xl:block w-72 @5xl:w-80">
        <svg
            ref={stroll}
            viewBox="0 0 285 243"
            className="block w-full origin-bottom"
            style={{ translate: '0 100%' }}
            aria-hidden="true"
        >
            <path
                d="M88.3122 45.5722L87.1391 56.5213C75.9799 55.6266 67.1848 53.5669 58.5368 50.334C46.9315 45.9956 34.748 56.2814 39.4849 67.7298C51.7985 97.4899 63.2369 113.193 82.0864 126.434C83.2567 127.256 84.267 128.295 85.025 129.508L86.1969 131.383C86.803 132.353 87.7503 133.06 88.8521 133.366C91.1882 134.015 92.5745 136.369 92.2081 138.765C91.3487 144.388 91.7906 148.578 94.6455 155.083C97.2967 159.628 96.3444 165.416 92.3766 168.872L90.324 170.659C89.5091 171.369 88.6128 171.98 87.6541 172.478L82.3545 175.234C81.4269 175.716 80.6437 176.436 80.0847 177.319L74.2147 186.598C73.1098 188.344 74.8443 190.499 76.7865 189.793C77.5347 189.521 78.3718 189.681 78.9668 190.21L79.3171 190.521C80.2817 191.379 80.5778 192.763 80.0481 193.94L78.9347 196.415C78.3294 197.76 77.294 198.865 75.9915 199.557L27.9065 225.102C26.512 225.843 24.957 226.23 23.3779 226.23C20.1861 226.23 17.2006 227.808 15.4025 230.445L15.1852 230.764C14.0097 232.488 13.3809 234.527 13.3809 236.613V240.517C13.3809 241.434 13.2886 242.349 13.1053 243.247L0 307.495H284.263V237.85C284.263 236.024 283.692 234.244 282.631 232.758C281.57 231.272 280.999 229.492 280.999 227.666V221.498C280.999 219.606 279.465 218.071 277.572 218.071C275.68 218.071 274.146 216.537 274.146 214.645V214.511C274.146 212.793 272.917 211.319 271.227 211.01L252.628 207.604C251.529 207.403 250.459 207.068 249.442 206.606L204.573 186.238C202.47 185.283 200.644 183.807 199.256 181.961C193.82 174.737 189.41 169.239 184.892 164.945C178.402 158.778 176.546 148.684 177.458 139.779C177.947 135.006 179.675 129.547 183.491 126.64C205.159 110.135 216.791 94.6519 224.398 65.1174C227.007 54.9842 216.975 46.7466 206.986 49.8636C198.768 52.4278 190.671 54.4651 179.826 56.5213L172.853 18.7032C171.925 13.6688 168.26 9.57583 163.358 8.09938L145.29 2.65727C144.6 2.44933 143.894 2.29637 143.179 2.19982L127.813 0.123288C123.033 -0.522696 118.266 1.40008 115.272 5.18211L93.6714 32.4671C90.6832 36.2417 88.8251 40.7854 88.3122 45.5722Z"
                fill="black"
                fillOpacity="0.2"
            />
        </svg>
    </div>
)

const BulletHoleMark = ({ hole, animate }: { hole: BulletHole; animate: boolean }) => (
    <span
        className="absolute"
        style={{ left: `${hole.x}%`, top: `${hole.y}%`, width: hole.size, height: hole.size, translate: '-50% -50%' }}
    >
        <svg
            ref={animate ? impact : undefined}
            viewBox="0 0 30 30"
            className="size-full"
            style={{ rotate: `${hole.rotation}deg` }}
            aria-hidden="true"
        >
            <path
                d="M10.7772 7.93645C10.6278 7.03649 11.7644 6.51758 12.3466 7.21994L15.1977 10.6597C15.4661 10.9835 15.9239 11.0763 16.2972 10.8826L20.2629 8.82492C21.0727 8.40476 21.9174 9.32539 21.4293 10.0961L19.039 13.8706C18.814 14.2259 18.8672 14.69 19.1668 14.9852L22.3492 18.1209C22.999 18.7612 22.3845 19.8491 21.5006 19.6231L17.1722 18.5161C16.7648 18.4119 16.3398 18.6059 16.1517 18.982L14.1528 22.9777C13.7447 23.7936 12.5201 23.5453 12.462 22.6349L12.1772 18.1762C12.1504 17.7566 11.8346 17.4124 11.4187 17.3497L7.00096 16.6834C6.09889 16.5473 5.9566 15.306 6.80449 14.9693L10.9569 13.3207C11.3478 13.1655 11.5775 12.7588 11.5087 12.3439L10.7772 7.93645Z"
                className="fill-[#ACB097] dark:fill-transparent"
                stroke="black"
                strokeWidth="2.2"
                strokeLinejoin="round"
            />
            <circle cx="15" cy="15" r="3.07" fill="black" />
        </svg>
        {animate &&
            Array.from({ length: PARTICLE_COUNT }, (_, index) => (
                <span
                    key={index}
                    ref={spray}
                    className={`absolute left-1/2 top-1/2 opacity-0 ${particleColors[index % particleColors.length]}`}
                />
            ))}
        {animate && (
            <span
                ref={eject}
                className="absolute left-1/2 top-1/2 h-2 w-1 rounded-[1px] border border-[#3B1A0F] bg-[#D9A441] opacity-0"
                style={{ marginLeft: CYLINDER_OFFSET_X, marginTop: CYLINDER_OFFSET_Y }}
            />
        )}
    </span>
)

type PosterProps = { src: string; title: string; width: number; height: number; className?: string }

const Poster = ({ src, title, width, height, className = '' }: PosterProps) => (
    <img
        src={src}
        alt={`Wanted poster: ${title}`}
        width={width}
        height={height}
        draggable={false}
        className={`pointer-events-none h-auto w-24 @lg:w-28 @2xl:w-36 @3xl:w-44 @5xl:w-48 ${className}`}
    />
)

type WantedBoardProps = { initialBulletHoles: BulletHole[]; children: React.ReactNode }

export const WantedBoard = ({ initialBulletHoles, children }: WantedBoardProps) => {
    const boardRef = useRef<HTMLElement>(null)
    const [bulletHoles, setBulletHoles] = useState(initialBulletHoles)
    const [kicking, setKicking] = useState(false)
    const kickTimer = useRef<ReturnType<typeof setTimeout>>()

    useEffect(() => {
        REVOLVER_IMAGES.kick.forEach((file) => {
            new Image().src = `${CURSOR_URL}/${file}`
        })
    }, [])

    const kick = () => {
        if (prefersReducedMotion()) return
        clearTimeout(kickTimer.current)
        setKicking(true)
        kickTimer.current = setTimeout(() => setKicking(false), KICK_MS)
    }

    const shoot = (event: React.MouseEvent) => {
        const board = boardRef.current
        if (!board || (event.target as Element).closest('a, button')) return
        kick()
        const rect = board.getBoundingClientRect()
        const hole = {
            id: Date.now(),
            x: ((event.clientX - rect.left) / rect.width) * 100,
            y: ((event.clientY - rect.top) / rect.height) * 100,
            rotation: Math.round(Math.random() * 360),
            size: Math.round(MIN_HOLE_SIZE + Math.random() * (MAX_HOLE_SIZE - MIN_HOLE_SIZE)),
        }
        setBulletHoles((holes) => [...holes, hole].slice(-MAX_BULLET_HOLES))
    }

    return (
        <section
            ref={boardRef}
            onClick={shoot}
            style={{ cursor: REVOLVER_CURSORS[kicking ? 'kick' : 'rest'] }}
            className="@container not-prose relative overflow-hidden cursor-crosshair select-none border-b border-primary"
        >
            <BoardBackground />
            {children}
            <div className="absolute inset-0 pointer-events-none">
                {bulletHoles.map((hole) => (
                    <BulletHoleMark key={hole.id} hole={hole} animate={hole.id >= initialBulletHoles.length} />
                ))}
            </div>
            <Silhouette />
        </section>
    )
}

export const CareersHero = () => (
    <WantedBoard initialBulletHoles={careersBulletHoles}>
        <div className="relative max-w-7xl mx-auto px-4 @xl:px-8">
            <div className="relative grid grid-cols-[1fr_auto_1fr] items-center gap-x-2 py-4 @3xl:py-6">
                <div className="flex justify-start @3xl:justify-center items-start -ml-10 @2xl:-ml-4 @3xl:ml-0">
                    <Poster
                        src={`${POSTER_URL}/poster_cracked_engineers_7f6143b896.png`}
                        title="Cracked engineers"
                        width={607}
                        height={811}
                        className="-rotate-3"
                    />
                </div>
                <div className="text-center text-black dark:text-white">
                    <h1 className="m-0 text-2xl @lg:text-3xl @5xl:text-4xl font-bold leading-tight">
                        <Logo
                            layout="logomark"
                            variant="mono"
                            title="PostHog"
                            className="inline-block h-[0.8em] w-auto align-[-0.05em]"
                        />{' '}
                        Most Wanted
                    </h1>
                    <p className="m-0 text-base @lg:text-xl @5xl:text-2xl font-bold opacity-50">(Careers)</p>
                </div>
                <div className="flex justify-end @3xl:justify-center items-start -mr-10 @2xl:-mr-4 @3xl:mr-0">
                    <Poster
                        src={`${POSTER_URL}/poster_ex_founders_fa1b0c215b.png`}
                        title="Ex-founders"
                        width={625}
                        height={825}
                        className="rotate-3"
                    />
                    <Poster
                        src={`${POSTER_URL}/poster_weird_and_wonderful_19838e72dc.png`}
                        title="Weird and wonderful"
                        width={571}
                        height={789}
                        className="hidden @6xl:block ml-2 mt-8 -rotate-2"
                    />
                </div>
            </div>
        </div>
    </WantedBoard>
)
