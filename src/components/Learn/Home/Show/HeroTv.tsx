import React from 'react'
import { SCREEN, SLOT, TV_ART } from './showFrame'
import WaveStatic from './WaveStatic'
import './show.css'
// The TV with its screen and its tape slot cut out, so the screen and the slot can be drawn behind it. No Cloudinary
// transformations: the push-in enlarges it, and q_auto would soften its outlines.
export const TV_SRC = 'https://res.cloudinary.com/dmukukwp6/image/upload/tv_84627434a2.png'

const pct = (v: number): string => `${(v * 100).toFixed(2)}%`

/** Where a part sits on the TV art, as CSS. */
export const onTv = (box: { left: number; top: number; width: number; height: number }): React.CSSProperties => ({
    position: 'absolute',
    left: pct(box.left),
    top: pct(box.top),
    width: pct(box.width),
    height: pct(box.height),
})

/** A dark backing slightly larger than the screen, so the page never shows round its edge. */
export const SCREEN_BACKING = {
    left: SCREEN.left - 0.012,
    top: SCREEN.top - 0.014,
    width: SCREEN.width + 0.024,
    height: SCREEN.height + 0.028,
}

/** The soft shadow under the TV, where it's set down. */
export function TvShadow({ opacity = 1 }: { opacity?: number }): JSX.Element {
    return (
        <div
            style={{
                position: 'absolute',
                left: '8%',
                width: '84%',
                top: '91%',
                height: '12%',
                opacity,
                background:
                    'radial-gradient(ellipse at center, rgba(0,0,0,.24) 0%, rgba(0,0,0,.1) 45%, rgba(0,0,0,0) 70%)',
            }}
        />
    )
}

/** The same for the slot: without it, a hairline of the page shows round the slot when the TV is small. */
export const SLOT_BACKING = {
    left: SLOT.left - 0.006,
    top: SLOT.top - 0.008,
    width: SLOT.width + 0.012,
    height: SLOT.height + 0.016,
}

/** The slot's opening: dark, with a shadow at the top. */
export function SlotOpening(): JSX.Element {
    return (
        <>
            <div style={{ ...onTv(SLOT_BACKING), background: '#070707' }} />
            <div style={{ ...onTv(SLOT), background: '#070707', boxShadow: 'inset 0 6px 10px rgba(0,0,0,.9)' }} />
        </>
    )
}

/** The slot's closed door, with the PostHog name on it. */
export function SlotFlap({
    fontSize,
    rotateX = 0,
    brightness = 1,
}: {
    fontSize: number
    rotateX?: number
    brightness?: number
}): JSX.Element {
    return (
        <div
            style={{
                ...onTv(SLOT),
                transformOrigin: '50% 0%',
                transform: `perspective(400px) rotateX(${rotateX}deg)`,
                background: '#333333',
                filter: `brightness(${brightness})`,
                borderBottom: '2px solid #111',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#9A9A9A',
                fontWeight: 700,
                fontSize,
            }}
        >
            PostHog
        </div>
    )
}

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t

/**
 * The "How to PostHog" tape coming out of the slot, spine first. `eject` goes 0 → 1: it slides out of the slot
 * and a little toward us, in one move, and ends sitting proud of the slot, a bit bigger than it so its label
 * reads. `tvHeight` is the
 * TV's height before any scaling, in px, so the label keeps its size relative to the TV.
 */
export function EjectedTape({ eject, tvHeight }: { eject: number; tvHeight: number }): JSX.Element {
    const tvWidth = (tvHeight * TV_ART.width) / TV_ART.height
    const spineH = tvHeight * SLOT.height
    const spineW = tvWidth * SLOT.width
    // As big as fits the label: it's the only text on the tape, so it gets the whole spine.
    const fontSize = Math.min(spineH * 0.6, (spineW * 0.86) / 8.4)
    return (
        <div
            style={{
                ...onTv(SLOT),
                visibility: eject > 0 ? 'inherit' : 'hidden',
                transformOrigin: '50% 50%',
                transform: `translateY(${lerp(-30, 8, eject).toFixed(2)}%) scale(${lerp(0.92, 1.18, eject).toFixed(
                    4
                )})`,
                filter: `brightness(${lerp(0.35, 1, Math.min(1, eject * 1.6)).toFixed(3)})`,
                boxSizing: 'border-box',
                background: 'linear-gradient(180deg, #2B2B2B, #1E1E1E)',
                border: '1.5px solid #0E0E0E',
                borderRadius: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: `0 ${(spineH * 0.25).toFixed(1)}px ${(spineH * 0.4).toFixed(1)}px rgba(0,0,0,${(
                    0.3 * eject
                ).toFixed(3)})`,
            }}
        >
            <div
                style={{
                    width: '90%',
                    height: '78%',
                    background: '#FFFFFF',
                    borderRadius: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: "'Permanent Marker', cursive",
                    fontSize,
                    lineHeight: 1,
                    color: '#111',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                }}
            >
                How to PostHog
            </div>
        </div>
    )
}

/**
 * The TV in the Learn home hero: static on the screen, the tape out of the slot, and a big yellow play button on
 * the screen. Pressing it plays the Learn sting (`onPlay`). Pointing at it or focusing it starts to load the sting
 * (`onWarm`). It draws exactly what the show's TV draws at the start and end of the show, so the hand-overs don't
 * show. `width` is in px.
 */
export default function HeroTv({
    width,
    hidden = false,
    onPlay,
    onWarm,
    playRef,
}: {
    width: number
    hidden?: boolean
    onPlay: () => void
    onWarm?: () => void
    /** The play button, so focus can return to it when the TV lands. */
    playRef?: React.Ref<HTMLButtonElement>
}): JSX.Element {
    const height = (width * TV_ART.height) / TV_ART.width
    // The button is most of the screen's height.
    const playSize = Math.round(height * SCREEN.height * 0.6)
    return (
        <div className="relative shrink-0" style={{ width, height, visibility: hidden ? 'hidden' : 'visible' }}>
            <div aria-hidden="true">
                <TvShadow />
                <div style={{ ...onTv(SCREEN_BACKING), background: '#1A1B16' }} />
                <div style={{ ...onTv(SCREEN), overflow: 'hidden' }}>
                    <WaveStatic paused={hidden} />
                </div>
                <SlotOpening />
                <SlotFlap fontSize={height * SLOT.height * 0.45} rotateX={-90} brightness={0.25} />
                <img src={TV_SRC} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
                <EjectedTape eject={1} tvHeight={height} />
            </div>
            <button
                ref={playRef}
                type="button"
                onClick={onPlay}
                onPointerEnter={onWarm}
                onFocus={onWarm}
                aria-label="Play the Learn sting"
                className="flex items-center justify-center border-0 bg-transparent p-0"
                style={{ ...onTv(SCREEN), cursor: 'pointer' }}
            >
                <svg
                    width={playSize}
                    height={playSize}
                    viewBox="0 0 48 48"
                    aria-hidden="true"
                    style={{ overflow: 'visible' }}
                >
                    {/* Hoglitos style: one 1.5px black line, flat colour, a flat 24% black shadow. */}
                    <path d="M13 8.5 L41 26.5 L13 44.5 Z" fill="rgba(0,0,0,0.24)" strokeLinejoin="round" />
                    <path
                        d="M13 6 L41 24 L13 42 Z"
                        fill="#FFA81C"
                        stroke="#000"
                        strokeWidth="1.5"
                        vectorEffect="non-scaling-stroke"
                        strokeLinejoin="round"
                    />
                </svg>
            </button>
        </div>
    )
}
