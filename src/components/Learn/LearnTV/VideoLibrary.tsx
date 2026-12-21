import React, { useEffect, useRef, useState } from 'react'
import { IconCheck, IconCopy, IconPlayFilled } from '@posthog/icons'
import OSButton from 'components/OSButton'
import { Select } from 'components/RadixUI/Select'
import usePostHog from 'hooks/usePostHog'
import { SPINE, VhsSpine } from './VhsTape'
import { TAPE_SERIES, type TapeSeries, type VhsTape } from './tapes'
import { learnVideoUrl } from './videos'
import './tapeShelf.css'

const COPIED_MS = 2000
/** The card is 300 px wide, with 8 px before it and 16 px after it. */
const CARD_SLOT = 324
/** Room above a spine for it to lift into. */
const LIFT = 14
const CLOSE_DELAY_MS = 150
/** The space after each spine. */
const SPINE_GAP = 4
/** In a narrow window, the tapes and the card are full size when the shelf is this wide, and shrink with it below. */
const NARROW_FULL_SIZE = 560
const MIN_ZOOM = 0.6
const MIN_CARD_ZOOM = 0.8

function CopyLinkButton({ path }: { path: string }): JSX.Element {
    const [copied, setCopied] = useState(false)
    const timer = useRef<ReturnType<typeof setTimeout>>()
    useEffect(() => () => clearTimeout(timer.current), [])

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(`${window.location.origin}${path}`)
        } catch {
            return
        }
        setCopied(true)
        clearTimeout(timer.current)
        timer.current = setTimeout(() => setCopied(false), COPIED_MS)
    }

    return (
        <OSButton
            type="button"
            variant="secondary"
            size="md"
            icon={copied ? <IconCheck /> : <IconCopy />}
            onClick={copy}
        >
            {copied ? 'Copied' : 'Copy link'}
        </OSButton>
    )
}

/** The preview card for the tape you point at: the poster, the length, and the way to play it. */
function PreviewCard({ id, tape, onPlay }: { id: string; tape: VhsTape; onPlay: () => void }): JSX.Element {
    const { video } = tape
    return (
        <div
            id={id}
            className="flex w-[300px] shrink-0 flex-col overflow-hidden rounded-md border border-primary bg-primary"
            // As tall as a lifted spine, so the card's top lines up with the tape you point at.
            style={{ height: SPINE.height + LIFT }}
        >
            <div className="relative aspect-video shrink-0 bg-accent">
                {video ? (
                    <img src={video.poster} alt="" loading="lazy" className="block size-full object-cover" />
                ) : (
                    <span className="flex size-full items-center justify-center text-sm font-bold text-secondary">
                        Coming soon
                    </span>
                )}
                {tape.duration && (
                    <span
                        className="absolute bottom-2 right-1.5 rounded-sm px-1.5 text-xs font-bold leading-[17px]"
                        style={{ background: 'rgb(0 0 0 / 0.78)', color: '#FFF' }}
                    >
                        {tape.duration}
                    </span>
                )}
            </div>
            {/* The text and buttons are centred in the space under the poster, so the gaps above and below match. */}
            <div className="flex flex-1 flex-col justify-center px-3.5">
                <h4 className="m-0 truncate text-[17px] font-bold !leading-5">{tape.title}</h4>
                <p className="m-0 mt-1 line-clamp-3 text-[13px] !leading-[17px] text-secondary">{tape.description}</p>
                {video && (
                    <div className="mt-2.5 flex gap-2">
                        <OSButton
                            asLink
                            variant="primary"
                            size="md"
                            to={learnVideoUrl(video)}
                            icon={<IconPlayFilled />}
                            onClick={onPlay}
                        >
                            Play
                        </OSButton>
                        <CopyLinkButton path={learnVideoUrl(video)} />
                    </div>
                )}
            </div>
        </div>
    )
}

/**
 * One series on a shelf: its tapes stand spine out in a row, and the last one leans a little, like a stack on a
 * shelf. Pointing at a spine (or focusing it, or tapping it) lifts it, and its preview card slides open right next
 * to it, pushing the tapes after it along. The card closes when the pointer leaves the tapes and the card, or the
 * focus leaves them. When the shelf is too narrow for that, the card opens under the tapes instead, shows the first
 * tape until you pick one, and the tapes and the card shrink together with the window.
 */
function TapeShelf({ series }: { series: TapeSeries }): JSX.Element {
    const posthog = usePostHog()
    const [active, setActive] = useState<number | null>(null)
    // A short wait before the card closes, so brushing past the edge of the shelf doesn't close it.
    const closeTimer = useRef<ReturnType<typeof setTimeout>>()
    useEffect(() => () => clearTimeout(closeTimer.current), [])
    const last = series.tapes.length - 1
    const cardId = `learn-tape-card-${series.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
    // The series' width decides the layout. With room for the tapes and a card side by side, the card opens beside
    // its tape. Without it, the card has its own row under the tapes and shows the first tape until you pick one,
    // and the tapes and the card shrink together with the window.
    const shelfRef = useRef<HTMLDivElement>(null)
    const [width, setWidth] = useState<number | null>(null)
    useEffect(() => {
        const shelf = shelfRef.current
        if (!shelf) return
        const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
        observer.observe(shelf)
        return () => observer.disconnect()
    }, [])
    const sideBySide = series.tapes.length * (SPINE.width + SPINE.shadow + SPINE_GAP) + CARD_SLOT
    const narrow = width !== null && width < sideBySide
    const zoom = narrow ? Math.max(MIN_ZOOM, Math.min(1, width / NARROW_FULL_SIZE)) : 1
    // The card stops shrinking sooner than the tapes, so its text stays easy to read.
    const cardZoom = Math.max(MIN_CARD_ZOOM, zoom)
    // The tape whose card shows. In a narrow window, the card shows the first tape until you pick one.
    const shown = narrow ? active ?? 0 : active
    const narrowTape = series.tapes[shown ?? 0]
    const play = (tape: VhsTape) =>
        posthog?.capture('learn_resource_selected', { resource: 'video', option: tape.slug, surface: 'learn_home' })

    return (
        // Measured at full width. Hidden until then, so a narrow window doesn't show the wide layout first and jump.
        <div ref={shelfRef} className="mt-7" style={width === null ? { visibility: 'hidden' } : undefined}>
            <h3 className="m-0 text-base font-bold">{series.title}</h3>
            {/* As wide as the tapes and the card, so the pointer leaves the shelf when it leaves them. */}
            <div
                className="mt-3 w-fit max-w-full"
                onMouseEnter={() => clearTimeout(closeTimer.current)}
                onMouseLeave={(e) => {
                    const shelf = e.currentTarget
                    // Keep the card open while the keyboard focus is in it. A closed card is inert and would drop it.
                    closeTimer.current = setTimeout(() => {
                        if (!shelf.contains(document.activeElement)) setActive(null)
                    }, CLOSE_DELAY_MS)
                }}
                onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setActive(null)
                }}
            >
                {/* `zoom` scales the tapes and their layout box together, so the shelf keeps its shape. */}
                <ul className="m-0 flex list-none items-end p-0" style={zoom === 1 ? undefined : { zoom }}>
                    {series.tapes.map((tape, i) => {
                        const isActive = i === active
                        return (
                            // As tall as a lifted spine, the same as an open card, so a closed card keeps no space.
                            <li
                                key={tape.slug}
                                className="flex items-end"
                                style={{ height: SPINE.height + SPINE.shadow + LIFT }}
                                onMouseEnter={() => setActive(i)}
                            >
                                <button
                                    type="button"
                                    className={`learn-tape-spine mr-1 block pt-3.5 ${
                                        i === last ? 'learn-tape-lean' : ''
                                    } ${i === shown ? 'is-active' : ''}`}
                                    aria-label={tape.title}
                                    aria-expanded={i === shown}
                                    aria-controls={narrow ? cardId : `${cardId}-${i}`}
                                    onFocus={() => setActive(i)}
                                    onClick={() => setActive(i)}
                                >
                                    <VhsSpine title={tape.title} color={series.color} />
                                </button>
                                {/* The card's slot, in wide windows. It is always there, so a closing card and an opening
                                one can slide at the same time. */}
                                <div
                                    className={`learn-tape-card-slot shrink-0 self-end overflow-hidden ${
                                        narrow ? 'hidden' : ''
                                    }`}
                                    style={{ width: isActive ? CARD_SLOT : 0 }}
                                    // A closed card can't be focused or clicked. Set on the element: React 18 has no
                                    // `inert` prop, and React 19 reads `inert=""` as false.
                                    ref={(slot) => slot?.toggleAttribute('inert', !isActive)}
                                >
                                    <div className="pb-[5px] pl-2 pr-4">
                                        <PreviewCard id={`${cardId}-${i}`} tape={tape} onPlay={() => play(tape)} />
                                    </div>
                                </div>
                            </li>
                        )
                    })}
                </ul>
                {/* In a narrow window there is no room beside the tapes, so the card opens under them. */}
                {narrow && (
                    <div className="mt-3" style={cardZoom === 1 ? undefined : { zoom: cardZoom }}>
                        <PreviewCard id={cardId} tape={narrowTape} onPlay={() => play(narrowTape)} />
                    </div>
                )}
            </div>
        </div>
    )
}

const ALL = 'all'
const PRODUCTS = Array.from(new Set(TAPE_SERIES.flatMap((series) => series.tapes.map((tape) => tape.product))))
const toTitleCase = (label: string): string =>
    label
        .toLowerCase()
        .replace(/\b(\w)/g, (letter) => letter.toUpperCase())
        .replace(/\bAi\b/g, 'AI')
        .replace(/\bMcp\b/g, 'MCP')

/**
 * The Videos section of the Learn home: "Video lessons", a product filter, and a shelf of VHS tapes for each series
 * in `tapes.ts`.
 */
export default function VideoLibrary(): JSX.Element {
    const [product, setProduct] = useState(ALL)
    const shelves = TAPE_SERIES.filter(
        (series) => product === ALL || series.tapes.some((tape) => tape.product === product)
    )
    const count = shelves.reduce((total, series) => total + series.tapes.filter((tape) => tape.video).length, 0)

    return (
        <section>
            <h2 className="m-0 text-xl font-bold">Video lessons</h2>
            <p className="mb-0 mt-1 text-secondary">Short videos, one concept each.</p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
                <Select
                    groups={[
                        {
                            label: '',
                            items: [
                                { value: ALL, label: 'All products' },
                                ...PRODUCTS.map((label) => ({ value: label, label: toTitleCase(label) })),
                            ],
                        },
                    ]}
                    placeholder="Product"
                    ariaLabel="Filter by product"
                    value={product}
                    onValueChange={(value) => {
                        if (value === product) return
                        setProduct(value)
                        window.posthog?.capture('learn_filter_changed', { surface: 'video_library', product: value })
                    }}
                    dataScheme="primary"
                />
                <span className="text-sm text-secondary">{count === 1 ? '1 video' : `${count} videos`}</span>
            </div>
            {shelves.map((series) => (
                <TapeShelf key={series.title} series={series} />
            ))}
        </section>
    )
}
