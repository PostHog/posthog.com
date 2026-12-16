import React from 'react'
import { BODY, Block, Card } from './WebDemo'

const { width, height, padding } = BODY
const RIGHT = width - padding
const TAB_WIDTHS = [64, 80, 48, 96, 56]
const GRID_TOP = 56
const LEFT_WIDTH = 228
const CHART_X = padding + LEFT_WIDTH + 12

export function ProductAnalyticsWebDemo(): JSX.Element {
    return (
        <>
            <Block x={padding} y={20} width={48} height={8} />
            {TAB_WIDTHS.map((tabWidth, index) => (
                <Block
                    key={index}
                    x={padding + 68 + TAB_WIDTHS.slice(0, index).reduce((sum, w) => sum + w + 20, 0)}
                    y={20}
                    width={tabWidth}
                    height={8}
                />
            ))}
            <line x1={padding} x2={RIGHT} y1={40} y2={40} className="stroke-border" vectorEffect="non-scaling-stroke" />
            <rect x={padding} y={38} width={48} height={2} className="fill-red" />

            <Card x={padding} y={GRID_TOP} width={LEFT_WIDTH} height={84} />
            <Block x={padding + 8} y={GRID_TOP + 10} width={56} height={8} />
            <circle cx={padding + 18} cy={GRID_TOP + 39} r={10} className="fill-blue" />
            <Block x={padding + 36} y={GRID_TOP + 29} width={96} height={20} />
            <Block x={padding + 140} y={GRID_TOP + 29} width={64} height={20} />
            <Block x={padding + 8} y={GRID_TOP + 64} width={48} height={8} />
            {[48, 64, 96].map((barWidth, index) => (
                <g key={index}>
                    <Card x={padding} y={GRID_TOP + 92 + index * 36} width={LEFT_WIDTH} height={28} />
                    <Block x={padding + 8} y={GRID_TOP + 102 + index * 36} width={barWidth} height={8} />
                </g>
            ))}

            <Card x={CHART_X} y={GRID_TOP} width={RIGHT - CHART_X} height={height - GRID_TOP - padding} />
            <Block x={CHART_X + 8} y={GRID_TOP + 8} width={80} height={20} />
            <Block x={CHART_X + 96} y={GRID_TOP + 8} width={48} height={20} />
            <Block x={CHART_X + 152} y={GRID_TOP + 8} width={96} height={20} />
            <Block x={RIGHT - 88} y={GRID_TOP + 8} width={80} height={20} />
            <Block
                x={CHART_X + 8}
                y={GRID_TOP + 36}
                width={RIGHT - CHART_X - 16}
                height={height - GRID_TOP - padding - 44}
            />
        </>
    )
}
