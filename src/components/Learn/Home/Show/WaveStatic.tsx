import React, { useEffect, useRef } from 'react'

/*
 * The TV's static, like a detuned analog channel: grey bands that wave slowly down the screen, broken up by noise and
 * scanlines. It's drawn small, a few hundred pixels, and scaled up with hard edges, so it's cheap and chunky like a
 * real CRT.
 */

/** The canvas's size, in its own pixels. The screen scales it up. */
const WIDTH = 96
const HEIGHT = 72
/** The grey levels the bands cycle through. */
const BANDS = [150, 95, 200, 120, 235, 80]

const mix = (a: number, b: number, k: number): number => a + (b - a) * k

/** Draws one frame of the static at `t` seconds. */
function drawStatic(context: CanvasRenderingContext2D, image: ImageData, t: number): void {
    const { data } = image
    for (let y = 0; y < HEIGHT; y++) {
        // Each row is pushed sideways by two slow waves, so the bands bend and travel down the screen.
        const shift = Math.sin(y * 0.11 + t * 2.4) * 7 + Math.sin(y * 0.035 - t * 1.3) * 11
        const scanline = y % 2 ? 0.62 : 1
        for (let x = 0; x < WIDTH; x++) {
            const u = (x + shift) * 0.16 + t * 0.6
            const band = ((u % BANDS.length) + BANDS.length) % BANDS.length
            const tone = mix(
                BANDS[Math.floor(band)],
                BANDS[(Math.floor(band) + 1) % BANDS.length],
                band - Math.floor(band)
            )
            // Bright ridges along each band, then noise on top.
            const ridge = 0.1 + 0.9 * Math.pow(Math.abs(Math.sin((x + shift) * 1.1)), 2.5)
            const noise = Math.random()
            const light = (0.12 + 1.05 * ridge * (0.45 + 0.55 * noise)) * scanline
            const sparkle = noise > 0.94 ? 110 : 0
            const i = (y * WIDTH + x) * 4
            const grey = Math.min(255, tone * light + sparkle)
            data[i] = grey
            data[i + 1] = grey
            data[i + 2] = grey
            data[i + 3] = 255
        }
    }
    context.putImageData(image, 0, 0)
}

/**
 * Animated analog static, filling its box. With reduced motion, it draws one still frame. `paused` stops it, for
 * when it's hidden behind something else.
 */
export default function WaveStatic({
    className = '',
    style,
    paused = false,
}: {
    className?: string
    style?: React.CSSProperties
    paused?: boolean
}): JSX.Element {
    const canvasRef = useRef<HTMLCanvasElement>(null)

    useEffect(() => {
        const canvas = canvasRef.current
        const context = canvas?.getContext('2d')
        if (!canvas || !context) return
        const image = context.createImageData(WIDTH, HEIGHT)
        const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
        if (still || paused) {
            drawStatic(context, image, 1.7)
            return
        }
        let frame = 0
        let last = 0
        const tick = (now: number) => {
            // About 12 frames a second, with the waves at less than half speed: a slow, lazy drift.
            if (now - last > 80) {
                drawStatic(context, image, (now / 1000) * 0.4)
                last = now
            }
            frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(frame)
    }, [paused])

    return (
        <canvas
            ref={canvasRef}
            width={WIDTH}
            height={HEIGHT}
            aria-hidden="true"
            className={className}
            style={{ width: '100%', height: '100%', display: 'block', imageRendering: 'pixelated', ...style }}
        />
    )
}
