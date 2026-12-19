import React from 'react'
import { motion } from 'framer-motion'
import { useId } from 'components/UI/utils'
import { Rule } from './Skeleton'

/** The PostHog app's chart styles, shared by the web demo's tiles and the Ask PostHog examples. Each chart draws at `x` and `y` in SVG units. */

const FUNNEL_LEFT = 24
const FUNNEL_BAR = 80
const FUNNEL_GAP = 28

export type FunnelStep = { name: string; share: number; detail: string }

/** The x of a funnel column, for notes that point at a bar. */
export const funnelColumnX = (x: number, index: number, barWidth = FUNNEL_BAR): number =>
    x + FUNNEL_LEFT + index * (barWidth + FUNNEL_GAP)

/** The width a funnel needs for its steps, with the same margin on each side. */
export const funnelWidth = (steps: number, barWidth = FUNNEL_BAR): number =>
    FUNNEL_LEFT * 2 + steps * barWidth + (steps - 1) * FUNNEL_GAP

/** Bars on a hatched track, with the step name and detail below. The labels take 40 units below the bars. */
export function FunnelBars({
    x,
    y,
    height,
    steps,
    colorClass,
    barWidth = FUNNEL_BAR,
}: {
    x: number
    y: number
    height: number
    steps: FunnelStep[]
    colorClass: string
    barWidth?: number
}): JSX.Element {
    const hatchId = `funnel-drop-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
    const bottom = y + height
    return (
        <g>
            <defs>
                <pattern
                    id={hatchId}
                    width={8}
                    height={8}
                    patternUnits="userSpaceOnUse"
                    patternTransform="rotate(45)"
                    className={colorClass}
                >
                    <rect width={8} height={8} fill="currentColor" opacity={0.08} />
                    <rect width={3} height={8} fill="currentColor" opacity={0.22} />
                </pattern>
            </defs>
            {steps.map((step, index) => {
                const columnX = funnelColumnX(x, index, barWidth)
                const barHeight = height * step.share
                return (
                    <g key={step.name}>
                        <rect x={columnX} y={y} width={barWidth} height={height} fill={`url(#${hatchId})`} />
                        <motion.rect
                            x={columnX}
                            width={barWidth}
                            rx={3}
                            fill="currentColor"
                            className={colorClass}
                            initial={{ y: bottom, height: 0 }}
                            animate={{ y: bottom - barHeight, height: barHeight }}
                            transition={{ type: 'spring', stiffness: 120, damping: 18, delay: index * 0.1 }}
                        />
                        <text x={columnX} y={bottom + 18} fontSize={11} fontWeight={600} className="fill-primary">
                            {step.name}
                        </text>
                        <text x={columnX} y={bottom + 34} fontSize={10} className="fill-secondary">
                            {step.detail}
                        </text>
                    </g>
                )
            })}
        </g>
    )
}

/** The point for `values[index]` (0 to 1) on a `TrendLine` with the same box. */
export const trendPoint = (
    { x, y, width, height }: { x: number; y: number; width: number; height: number },
    values: number[],
    index: number
): { x: number; y: number } => ({
    x: x + 12 + (index * (width - 24)) / (values.length - 1),
    y: y + height - values[index] * height,
})

/** A line over a baseline. `values` go from 0 (the baseline) to 1 (the top of the box). */
export function TrendLine({
    x,
    y,
    width,
    height,
    values,
    colorClass,
}: {
    x: number
    y: number
    width: number
    height: number
    values: number[]
    colorClass: string
}): JSX.Element {
    const box = { x, y, width, height }
    const path = values
        .map((_, index) => {
            const point = trendPoint(box, values, index)
            return `${index ? 'L' : 'M'} ${point.x} ${point.y}`
        })
        .join(' ')
    return (
        <g>
            <Rule x1={x + 12} x2={x + width - 12} y1={y + height} y2={y + height} />
            <motion.path
                d={path}
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
                className={colorClass}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.8 }}
            />
        </g>
    )
}

const CELL_WIDTH = 52
const CELL_HEIGHT = 20
const CELL_STEP = 56
const ROW_STEP = 24

/** The height a retention grid needs for its rows. */
export const retentionHeight = (rows: number): number => (rows - 1) * ROW_STEP + CELL_HEIGHT

/** The width a retention grid needs for its labels and columns. */
export const retentionWidth = (columns: number, labelWidth = 60): number =>
    labelWidth + (columns - 1) * CELL_STEP + CELL_WIDTH

/** Cohort rows of cells, shaded by value (0 to 1). */
export function RetentionGrid({
    x,
    y,
    rows,
    colorClass,
    labelWidth = 60,
}: {
    x: number
    y: number
    rows: { label: string; cohort: number[] }[]
    colorClass: string
    labelWidth?: number
}): JSX.Element {
    return (
        <g>
            {rows.map(({ label, cohort }, row) => {
                const rowY = y + row * ROW_STEP
                return (
                    <g key={label}>
                        <text x={x} y={rowY + 14} fontSize={10} className="fill-primary">
                            {label}
                        </text>
                        {cohort.map((value, column) => {
                            const cellX = x + labelWidth + column * CELL_STEP
                            return (
                                <g key={column}>
                                    <motion.rect
                                        x={cellX}
                                        y={rowY}
                                        width={CELL_WIDTH}
                                        height={CELL_HEIGHT}
                                        rx={3}
                                        fill="currentColor"
                                        className={colorClass}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 0.15 + value * 0.75 }}
                                        transition={{ duration: 0.4, delay: (row + column) * 0.04 }}
                                    />
                                    <text
                                        x={cellX + CELL_WIDTH / 2}
                                        y={rowY + 14}
                                        fontSize={9}
                                        fontWeight={600}
                                        textAnchor="middle"
                                        className={value > 0.5 ? 'fill-white' : 'fill-primary'}
                                    >
                                        {Math.round(value * 100)}%
                                    </text>
                                </g>
                            )
                        })}
                    </g>
                )
            })}
        </g>
    )
}

const BAR_STEP = 26

/** The height a bar list needs for its rows. */
export const barListHeight = (rows: number): number => (rows - 1) * BAR_STEP + 20

/** Soft bars with the label inside and the value at the right, sized by `share` (0 to 1). */
export function BarList({
    x,
    y,
    width,
    rows,
    colorClass,
}: {
    x: number
    y: number
    width: number
    rows: { label: string; share: number; value: string }[]
    colorClass: string
}): JSX.Element {
    return (
        <g>
            {rows.map(({ label, share, value }, index) => {
                const rowY = y + index * BAR_STEP
                return (
                    <g key={label}>
                        <motion.rect
                            x={x}
                            y={rowY}
                            height={20}
                            rx={3}
                            fill="currentColor"
                            opacity={0.15}
                            className={colorClass}
                            initial={{ width: 0 }}
                            animate={{ width: width * share }}
                            transition={{ duration: 0.5, ease: 'easeOut' }}
                        />
                        <text x={x + 6} y={rowY + 14} fontSize={10} className="fill-primary">
                            {label}
                        </text>
                        <text x={x + width - 6} y={rowY + 14} fontSize={10} textAnchor="end" className="fill-secondary">
                            {value}
                        </text>
                    </g>
                )
            })}
        </g>
    )
}
