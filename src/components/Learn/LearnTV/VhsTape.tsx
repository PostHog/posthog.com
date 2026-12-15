import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import OSButton from 'components/OSButton'
import usePostHog from 'hooks/usePostHog'
import PlaceholderPlayer from './PlaceholderPlayer'
import { TAPE_COLOR_CLASSES, type TapeColor, type VhsTape as VhsTapeData } from './tapes'
import { learnVideoUrl } from './videos'
import tapeBody from './art/vhs-tape-body.svg'
import tapeAccent from './art/vhs-tape-accent.svg'
import tapeLabel from './art/vhs-tape-label.svg'
// The Permanent Marker font for the handwritten title.
import '../Home/Show/show.css'

// Server rendering has no layout to measure.
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/** The nearest ancestor that scrolls. The preview card flips below the tape when it has no room above inside it. */
function scrollBoundaryTop(element: HTMLElement): number {
    let node = element.parentElement
    while (node) {
        const { overflowY } = getComputedStyle(node)
        if ((overflowY === 'auto' || overflowY === 'scroll') && node.scrollHeight > node.clientHeight) {
            return node.getBoundingClientRect().top
        }
        node = node.parentElement
    }
    return 0
}

/**
 * The tape art: three layers from the Hoglitos VHS tape in Figma. The label accent is a mask filled with the
 * group's brand color, so one set of files serves every color. The product and title are live text.
 */
function TapeArt({ tape, color }: { tape: VhsTapeData; color: TapeColor }): JSX.Element {
    const mask = { maskImage: `url(${tapeAccent})`, WebkitMaskImage: `url(${tapeAccent})` }
    return (
        <span aria-hidden="true" className="@container relative block aspect-[320/192] w-full">
            <img src={tapeBody} alt="" className="absolute inset-0 size-full" draggable={false} />
            <span
                className={`absolute inset-0 [mask-size:100%_100%] [-webkit-mask-size:100%_100%] ${TAPE_COLOR_CLASSES[color]}`}
                style={mask}
            />
            <img src={tapeLabel} alt="" className="absolute inset-0 size-full" draggable={false} />
            {/* Positions and sizes from the Figma component, as fractions of the 320px tape. */}
            <span className="absolute left-[30.07%] right-[34%] top-[42.46%] truncate font-rounded text-[2.5cqw] font-bold leading-none text-black">
                {tape.product}
            </span>
            <span
                className="absolute left-[31.12%] right-[33.74%] top-[49.96%] line-clamp-2 rotate-2 text-[3.44cqw] leading-[1.14] text-black"
                style={{ fontFamily: "'Permanent Marker', sans-serif" }}
            >
                {tape.title}
            </span>
        </span>
    )
}

/** The 16:9 thumbnail in the preview. Placeholder tapes show a mock chart in the tape's color. */
function Thumbnail({ tape, color }: { tape: VhsTapeData; color: TapeColor }): JSX.Element {
    const bars = [42, 65, 58, 82, 69, 89]
    return (
        <div className="relative aspect-video overflow-hidden bg-dark">
            {tape.video ? (
                <img src={tape.video.poster} alt="" loading="lazy" className="block size-full object-cover" />
            ) : (
                <div className="absolute inset-3 flex flex-col rounded bg-white p-2.5 dark:bg-accent">
                    <div className="h-2 rounded-sm bg-accent dark:bg-primary" />
                    <div className="mt-auto flex h-[70%] items-end gap-2">
                        {bars.map((height, i) => (
                            <div
                                key={i}
                                className={`flex-1 rounded-t-sm ${TAPE_COLOR_CLASSES[color]}`}
                                style={{ height: `${height}%` }}
                            />
                        ))}
                    </div>
                </div>
            )}
            <span className="absolute bottom-2 right-2 rounded-sm bg-black/80 px-1.5 text-xs font-bold text-white">
                {tape.duration}
            </span>
        </div>
    )
}

/**
 * One VHS tape and its preview card. The tape is a button. Hover or keyboard focus opens the preview, and a tap
 * opens it on touch screens. Enter moves focus to Play, and Esc closes the preview. Nothing plays until Play.
 */
export default function VhsTape({
    tape,
    color,
    open,
    onOpenChange,
}: {
    tape: VhsTapeData
    color: TapeColor
    open: boolean
    onOpenChange: (open: boolean) => void
}): JSX.Element {
    const posthog = usePostHog()
    const rootRef = useRef<HTMLDivElement>(null)
    const tapeRef = useRef<HTMLButtonElement>(null)
    const cardRef = useRef<HTMLDivElement>(null)
    const [placement, setPlacement] = useState<'above' | 'below'>('above')
    const [playerOpen, setPlayerOpen] = useState(false)
    const [copied, setCopied] = useState(false)
    // Esc returns focus to the tape. That focus must not open the preview again.
    const skipFocusOpen = useRef(false)
    const previewId = `tape-preview-${tape.slug}`
    const link = tape.video ? learnVideoUrl(tape.video) : `/learn/videos#${tape.slug}`

    const focusPlay = () => cardRef.current?.querySelector<HTMLElement>('[data-tape-play]')?.focus()
    const close = (focusTape = false) => {
        onOpenChange(false)
        if (focusTape) {
            skipFocusOpen.current = true
            tapeRef.current?.focus()
        }
    }

    useIsomorphicLayoutEffect(() => {
        if (!open || !tapeRef.current || !cardRef.current) return
        const room = tapeRef.current.getBoundingClientRect().top - scrollBoundaryTop(tapeRef.current)
        setPlacement(room >= cardRef.current.offsetHeight + 8 ? 'above' : 'below')
    }, [open])

    // A tap outside closes the preview on touch screens.
    useEffect(() => {
        if (!open || playerOpen) return
        const onPointerDown = (event: PointerEvent) => {
            if (!rootRef.current?.contains(event.target as Node)) onOpenChange(false)
        }
        document.addEventListener('pointerdown', onPointerDown)
        return () => document.removeEventListener('pointerdown', onPointerDown)
    }, [open, playerOpen])

    const capturePlay = () =>
        posthog?.capture('learn_resource_selected', {
            resource: 'video',
            option: tape.slug,
            surface: 'learn_home',
            placeholder: !tape.video,
        })

    const copyLink = async () => {
        try {
            await navigator.clipboard.writeText(`${window.location.origin}${link}`)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        } catch {
            setCopied(false)
        }
    }

    return (
        <div
            ref={rootRef}
            id={tape.slug}
            data-open={open}
            className={`group relative scroll-mt-24 ${open ? 'z-20' : 'z-0'}`}
            onPointerEnter={(event) => event.pointerType === 'mouse' && onOpenChange(true)}
            onPointerLeave={(event) => event.pointerType === 'mouse' && !playerOpen && onOpenChange(false)}
            onBlur={(event) => {
                if (!playerOpen && !rootRef.current?.contains(event.relatedTarget as Node)) onOpenChange(false)
            }}
            onKeyDown={(event) => {
                // The player is in a portal, but its events still reach this element. The player handles its own Esc.
                if (event.key === 'Escape' && open && !playerOpen) {
                    event.stopPropagation()
                    close(true)
                }
            }}
        >
            <button
                ref={tapeRef}
                type="button"
                aria-label={`${tape.title}, ${tape.product.toLowerCase()}, ${tape.duration}. Show preview`}
                aria-expanded={open}
                aria-controls={previewId}
                className="block w-full cursor-pointer rounded border-0 bg-transparent p-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue"
                onFocus={() => {
                    if (skipFocusOpen.current) {
                        skipFocusOpen.current = false
                        return
                    }
                    onOpenChange(true)
                }}
                onClick={() => {
                    // Enter, Space, a click, or a tap: open the preview and move to Play.
                    onOpenChange(true)
                    requestAnimationFrame(focusPlay)
                }}
            >
                <span className="block transition-transform duration-150 motion-reduce:transition-none motion-safe:group-data-[open=true]:-translate-y-3.5 motion-safe:group-data-[open=true]:-rotate-[1.5deg] motion-safe:group-data-[open=true]:drop-shadow-[0_12px_7px_rgba(0,0,0,0.3)]">
                    <TapeArt tape={tape} color={color} />
                </span>
            </button>
            <div
                ref={cardRef}
                id={previewId}
                role="group"
                aria-label={`${tape.title} preview`}
                hidden={!open}
                className={`absolute left-1/2 w-[min(300px,100%)] -translate-x-1/2 ${
                    placement === 'above' ? 'bottom-full pb-2' : 'top-full pt-2'
                }`}
            >
                <div className="overflow-hidden rounded-md border border-primary bg-primary shadow-xl">
                    <Thumbnail tape={tape} color={color} />
                    <div className="px-3.5 pb-3.5 pt-3">
                        <p className="m-0 text-[17px] font-bold leading-snug">{tape.title}</p>
                        <p className="m-0 mt-1.5 text-sm leading-normal text-secondary">{tape.description}</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                            {tape.video ? (
                                <OSButton
                                    asLink
                                    to={link}
                                    variant="primary"
                                    size="md"
                                    data-tape-play
                                    onClick={capturePlay}
                                >
                                    ▶ Play
                                </OSButton>
                            ) : (
                                <OSButton
                                    variant="primary"
                                    size="md"
                                    data-tape-play
                                    onClick={() => {
                                        capturePlay()
                                        setPlayerOpen(true)
                                    }}
                                >
                                    ▶ Play
                                </OSButton>
                            )}
                            <OSButton variant="secondary" size="md" onClick={copyLink}>
                                {copied ? 'Copied' : 'Copy link'}
                            </OSButton>
                            <span aria-live="polite" className="sr-only">
                                {copied ? 'Link copied' : ''}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
            {!tape.video && (
                <PlaceholderPlayer
                    tape={tape}
                    open={playerOpen}
                    onOpenChange={(next) => {
                        setPlayerOpen(next)
                        // Back to Play, which stays open under the player.
                        if (!next) requestAnimationFrame(focusPlay)
                    }}
                />
            )}
        </div>
    )
}
