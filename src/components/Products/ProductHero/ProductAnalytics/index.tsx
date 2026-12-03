import React from 'react'
import { IconSparkles } from '@posthog/icons'
import './animations.css'

const WIDTH = 1000
const HEIGHT = 300
const GRADIENT_ID = 'product-analytics-hero-line-gradient'
const SIGNUPS = [
    8, 14, 22, 26, 25, 26, 30, 38, 39, 37, 38, 36, 30, 24, 27, 40, 45, 44, 45, 44, 40, 36, 35, 42, 52, 55, 62,
]

function smoothPath(points: [number, number][]): string {
    return points.reduce((path, [x, y], index) => {
        if (index === 0) {
            return `M${x},${y}`
        }
        const [prevX, prevY] = points[index - 1]
        const midX = (prevX + x) / 2
        return `${path} C${midX},${prevY} ${midX},${y} ${x},${y}`
    }, '')
}

export default function ProductAnalyticsVisual(): JSX.Element {
    const min = Math.min(...SIGNUPS)
    const range = Math.max(...SIGNUPS) - min || 1
    const coords = SIGNUPS.map((point, index): [number, number] => [
        (index / (SIGNUPS.length - 1)) * WIDTH,
        HEIGHT - ((point - min) / range) * HEIGHT,
    ])
    const endTop = `${(coords[coords.length - 1][1] / HEIGHT) * 100}%`

    return (
        <div
            className="pointer-events-none relative mt-8 h-48 @3xl:absolute @3xl:inset-x-0 @3xl:top-12 @3xl:bottom-40 @3xl:mt-0 @3xl:h-auto"
            aria-hidden
        >
            <div className="absolute inset-y-0 left-0 right-40">
                <svg
                    viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                    preserveAspectRatio="none"
                    className="product-analytics-hero-line size-full overflow-visible"
                >
                    <defs>
                        <linearGradient id={GRADIENT_ID} x1="0" x2="1" y1="0" y2="0">
                            <stop offset="0%" className="[stop-color:theme(colors.brand.blue.lighter)]" />
                            <stop offset="55%" className="[stop-color:theme(colors.brand.blue.DEFAULT)]" />
                            <stop offset="100%" className="[stop-color:theme(colors.brand.green.DEFAULT)]" />
                        </linearGradient>
                    </defs>
                    <path
                        d={smoothPath(coords)}
                        fill="none"
                        stroke={`url(#${GRADIENT_ID})`}
                        strokeWidth={4}
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                    />
                </svg>
                <span
                    className="product-analytics-hero-end absolute left-full size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-green ring-4 ring-brand-green/20"
                    style={{ top: endTop }}
                />
            </div>
            <div className="product-analytics-hero-end absolute right-0 w-36 -translate-y-1/2" style={{ top: endTop }}>
                <div className="flex items-center gap-1 text-sm font-semibold text-secondary">
                    <IconSparkles className="size-4 text-brand-blue" />
                    Signups
                </div>
                <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold leading-tight text-primary">31.4k</span>
                    <span className="text-sm font-semibold text-brand-green-darker dark:text-brand-green">+9%</span>
                </div>
            </div>
        </div>
    )
}
