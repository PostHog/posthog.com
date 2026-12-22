import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
    LandingTarget,
    PUSH_MS,
    RGB,
    SCREEN,
    TV_ART,
    VIDEO_MS,
    VIDEO_START,
    frameTime,
    showEndAt,
    showFrame,
    videoEndAt,
} from './showFrame'
import { EjectedTape, SCREEN_BACKING, SlotFlap, SlotOpening, TV_SRC, TvShadow, onTv } from './HeroTv'
import WaveStatic from './WaveStatic'
import './show.css'

/** The page's own background behind `node`: the first ancestor with a colour that isn't see-through. */
function pageColor(node: HTMLElement | null): RGB | undefined {
    for (let el = node; el; el = el.parentElement) {
        const match = window
            .getComputedStyle(el)
            .backgroundColor.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/)
        if (match && (match[4] === undefined || Number(match[4]) > 0.95)) {
            return { r: Number(match[1]), g: Number(match[2]), b: Number(match[3]) }
        }
    }
    return undefined
}

/**
 * The videos the TV plays, in turn: each press of play plays the next one, and after the last it starts again from
 * the first. Each is hosted on Wistia, as its 1080p mp4, played straight in a video element so the show controls it
 * frame by frame. To add or replace one, take its address from https://fast.wistia.com/embed/medias/<media id>.json
 * (the 1080p `hd_mp4_video` asset, with `.bin` swapped for `/file.mp4`), and set `ms` to its length.
 */
const STINGS = [
    {
        // learn-bumper (media yw2fwhga4x), about 7 MB
        src: 'https://embed-ssl.wistia.com/deliveries/55a489c390d49afacaf09c75cb8dcd06d2bc5b2e/file.mp4',
        ms: VIDEO_MS,
        label: 'The Learn sting',
    },
    {
        // hoggie-jam (media c3z03s5sk6), about 27 MB
        src: 'https://embed-ssl.wistia.com/deliveries/8cc99537a6d541792ba50728190bb101e58d934b/file.mp4',
        ms: 74900,
        label: 'Hoggie jam',
    },
]

/** What the hero's play button calls. */
export interface LearnShowHandle {
    /** Plays the next video. Call it in the click itself: a browser only lets a page play sound after a click. */
    play: () => void
    /** Starts to load the next video, so it is ready when play is pressed. Call it on hover or focus of play. */
    warm: () => void
}

const prefersStill = (): boolean => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

/**
 * The Learn sting. It waits, out of sight, until someone presses play on the hero's TV (`landingRef`). Then it
 * covers the window, sidebar and all: the camera pushes into the TV's screen until the static fills the window, and
 * the sting plays with its sound. When it ends, the camera pulls back to the whole TV, the "How to PostHog" tape
 * ejects, and the TV glides back to its spot in the hero (`onLanded`). The hero hides its own TV in between
 * (`onStart`). "Skip" jumps to the end of the sting. With reduced motion, the sting plays without the camera moves.
 * See the README.
 */
const LearnShow = forwardRef<
    LearnShowHandle,
    {
        /** The show is starting: the hero hides its TV until the show's TV lands back on it. */
        onStart: () => void
        onLanded: () => void
        landingRef: React.RefObject<HTMLElement>
    }
>(function LearnShow({ onStart, onLanded, landingRef }, ref) {
    const anchorRef = useRef<HTMLSpanElement>(null)
    const stageRef = useRef<HTMLDivElement>(null)
    const videoRefs = useRef<(HTMLVideoElement | null)[]>([])
    // The video this show plays (`current`), and the one the next press plays
    const [current, setCurrent] = useState(0)
    const currentRef = useRef(0)
    const nextRef = useRef(0)
    const skipRef = useRef<HTMLButtonElement>(null)
    // The window the show covers: the Reader view it's in, or the whole page outside one.
    const [host, setHost] = useState<{ node: HTMLElement; fixed: boolean } | null>(null)
    const [size, setSize] = useState<{ width: number; height: number } | null>(null)
    const [playing, setPlaying] = useState(false)
    const [elapsed, setElapsed] = useState(0)
    // Where the hero's TV is: where the show starts and where it lands.
    const [target, setTarget] = useState<LandingTarget | undefined>(undefined)
    // The page's background, so the room around the TV is the page's own colour.
    const [room, setRoom] = useState<RGB | undefined>(undefined)
    const startRef = useRef(0)
    const playingRef = useRef(false)

    useEffect(() => {
        const reader = anchorRef.current?.closest<HTMLElement>('[data-app="ReaderView"]')
        setHost(reader ? { node: reader, fixed: false } : { node: document.body, fixed: true })
        setRoom(pageColor(anchorRef.current))
    }, [])

    // Size the stage to the window it covers.
    useEffect(() => {
        const stage = stageRef.current
        if (!stage) return
        const measure = () => setSize({ width: stage.clientWidth, height: stage.clientHeight })
        measure()
        const observer = new ResizeObserver(measure)
        observer.observe(stage)
        return () => observer.disconnect()
    }, [host])

    /** Where the hero's TV is now, from the stage's centre. */
    const measureHero = useCallback((): LandingTarget | undefined => {
        const spot = landingRef.current?.getBoundingClientRect()
        const stage = stageRef.current?.getBoundingClientRect()
        if (!spot || !stage || spot.width === 0) return undefined
        return {
            x: spot.left + spot.width / 2 - (stage.left + stage.width / 2),
            y: spot.top + spot.height / 2 - (stage.top + stage.height / 2),
            width: spot.width,
        }
    }, [landingRef])

    useImperativeHandle(
        ref,
        () => ({
            warm: () => {
                const video = videoRefs.current[nextRef.current]
                if (!video || video.preload === 'auto' || playingRef.current) return
                // Chrome keeps a paused video's metadata-only load as it is, so load it again with the new setting
                video.preload = 'auto'
                video.load()
            },
            play: () => {
                if (playingRef.current) return
                const index = nextRef.current
                nextRef.current = (index + 1) % STINGS.length
                currentRef.current = index
                setCurrent(index)
                window.posthog?.capture('learn_sting_played', { video: STINGS[index].label })
                const video = videoRefs.current[index]
                if (video) {
                    // Start and stop the sting inside the click, so the browser lets it play with sound later on.
                    video.muted = false
                    video.play().catch(() => undefined)
                    video.pause()
                    video.currentTime = 0
                }
                playingRef.current = true
                setTarget(measureHero())
                setRoom(pageColor(anchorRef.current))
                setElapsed(0)
                setPlaying(true)
                onStart()
            },
        }),
        [measureHero, onStart]
    )

    // The clock. It runs from the click to the landing. With reduced motion, it skips the camera moves.
    useEffect(() => {
        if (!playing) return
        const still = prefersStill()
        let frame = 0
        const { ms } = STINGS[currentRef.current]
        startRef.current = performance.now() - (still ? PUSH_MS : 0)
        const tick = (now: number) => {
            if (still && now - startRef.current >= videoEndAt(ms)) startRef.current = now - showEndAt(ms)
            const next = Math.min(showEndAt(ms), now - startRef.current)
            setElapsed(next)
            if (next < showEndAt(ms)) frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(frame)
    }, [playing])

    const width = size?.width ?? 1280
    const height = size?.height ?? 800
    const f = showFrame(frameTime(elapsed, STINGS[current].ms), width, height, target, room)

    // The sting starts once the static fills the window, and stops when the camera pulls back.
    const videoStarted = playing && elapsed >= VIDEO_START && elapsed < videoEndAt(STINGS[current].ms)
    useEffect(() => {
        const video = videoRefs.current[currentRef.current]
        if (!video) return
        if (!videoStarted) {
            video.pause()
            return
        }
        video.currentTime = 0
        video.muted = false
        video.play().catch(() => {
            video.muted = true
            return video.play().catch(() => undefined)
        })
    }, [videoStarted])

    // As the TV heads home, look again for its spot, in case the window changed size.
    useEffect(() => {
        if (!f.revealed || !playing) return
        const spot = measureHero()
        if (spot) setTarget(spot)
    }, [f.revealed])

    // At the end, hand over to the hero's own TV, and wait for the next press.
    useEffect(() => {
        if (!playing || !f.done) return
        playingRef.current = false
        setPlaying(false)
        setElapsed(0)
        onLanded()
    }, [f.done])

    // The hero's play button hides while the show runs, so keyboard focus moves to Skip, the show's only control.
    useEffect(() => {
        if (playing) skipRef.current?.focus({ preventScroll: true })
    }, [playing])

    // Skip to the end of the sting: the camera still pulls back and the TV still lands.
    const skip = useCallback(() => {
        // Skip stays focusable until the reveal, so a press after the video ends, or a second press, does nothing.
        const elapsedMs = performance.now() - startRef.current
        if (elapsedMs >= videoEndAt(STINGS[currentRef.current].ms)) return
        window.posthog?.capture('learn_sting_skipped', {
            video: STINGS[currentRef.current].label,
            seconds_watched: Math.max(0, Math.round((elapsedMs - VIDEO_START) / 1000)),
        })
        startRef.current = Math.min(startRef.current, performance.now() - videoEndAt(STINGS[currentRef.current].ms))
        videoRefs.current[currentRef.current]?.pause()
    }, [])

    const tvBox: React.CSSProperties = {
        position: 'absolute',
        left: '50%',
        top: '50%',
        width: f.tv.width,
        aspectRatio: `${TV_ART.width} / ${TV_ART.height}`,
        transform: f.tv.transform,
        willChange: 'transform',
    }

    const show = (
        <section
            aria-label="What is PostHog Learn?"
            aria-hidden={!playing}
            className={`not-prose ${host?.fixed ? 'fixed' : 'absolute'} inset-0 z-50`}
            style={{
                visibility: playing ? 'visible' : 'hidden',
                // As the TV heads home, clicks go to the page again.
                pointerEvents: playing && !f.revealed ? 'auto' : 'none',
            }}
        >
            <div
                ref={stageRef}
                className="relative h-full w-full overflow-hidden"
                style={{ background: f.stageBackground }}
            >
                <div className="absolute inset-0">
                    {/* The TV's back layer: the screen and the slot, drawn behind the TV art's cut-outs. */}
                    <div aria-hidden="true" style={{ ...tvBox, zIndex: 1 }}>
                        <TvShadow opacity={f.shadow} />
                        <div style={{ ...onTv(SCREEN_BACKING), background: '#1A1B16' }} />
                        <div style={{ ...onTv(SCREEN), overflow: 'hidden', background: '#23251D' }}>
                            <WaveStatic paused={!playing} />
                        </div>
                        <SlotOpening />
                        <SlotFlap fontSize={f.flap.fontSize} rotateX={f.flap.rotateX} brightness={f.flap.brightness} />
                    </div>

                    {/* The TV art, in front of the screen and the slot, then the tape coming out of the slot. */}
                    <div aria-hidden="true" style={{ ...tvBox, zIndex: 3, pointerEvents: 'none' }}>
                        <img
                            src={TV_SRC}
                            alt=""
                            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
                        />
                        <EjectedTape eject={f.eject} tvHeight={f.tv.height} />
                    </div>

                    {/* The videos, full window. Only the one this show plays is shown. */}
                    <div
                        className="absolute inset-0"
                        style={{ zIndex: 5, opacity: f.video.opacity, background: '#000', pointerEvents: 'none' }}
                    >
                        {STINGS.map(({ src, label }, index) => (
                            <video
                                key={src}
                                ref={(video) => (videoRefs.current[index] = video)}
                                src={src}
                                playsInline
                                // Load only the metadata until someone points at play (`warm`), and then only the
                                // video that press plays
                                preload="metadata"
                                hidden={index !== current}
                                aria-label={label}
                                className="h-full w-full object-cover"
                            />
                        ))}
                    </div>
                </div>

                {playing && !f.revealed && (
                    <div className="absolute bottom-6 right-6 z-10 flex gap-2" style={{ opacity: f.skip.opacity }}>
                        <button
                            ref={skipRef}
                            type="button"
                            onClick={skip}
                            className="rounded-md border-[1.5px] border-current bg-transparent px-3 py-1.5 text-[13px] font-semibold"
                            style={{ color: '#F4F4EF' }}
                        >
                            Skip
                        </button>
                    </div>
                )}
            </div>
        </section>
    )

    return (
        <>
            <span ref={anchorRef} hidden />
            {host && createPortal(show, host.node)}
        </>
    )
})

export default LearnShow
