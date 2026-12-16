import React from 'react'
import { useCurrentProduct } from 'components/Products/ProductRedesign/context'
import { Block, Card } from './Skeleton'
import { WEB_BODY } from './WebDemo'
import { Mention, PANE_TEXT, SLACK_BODY } from './SlackDemo'

const { width, height, padding } = WEB_BODY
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

const MESSAGE_X = SLACK_BODY.padding + 44
const REPLY_Y = 84

export function ProductAnalyticsSlackDemo(): JSX.Element {
    const current = useCurrentProduct()
    const CurrentIcon = current?.Icon

    return (
        <>
            <Block x={SLACK_BODY.padding} y={16} width={32} height={32} rx={6} />
            <Block x={MESSAGE_X} y={18} width={72} height={9} />
            <Mention x={MESSAGE_X} y={44} width={62}>
                @PostHog
            </Mention>
            <Block x={MESSAGE_X + 66} y={35} width={200} height={10} />
            <Block x={MESSAGE_X} y={52} width={140} height={10} />

            <Block x={SLACK_BODY.padding} y={REPLY_Y} width={32} height={32} rx={6} />
            {CurrentIcon && (
                <CurrentIcon
                    x={SLACK_BODY.padding + 6}
                    y={REPLY_Y + 6}
                    width={20}
                    height={20}
                    className={`text-${current.color}`}
                />
            )}
            <text x={MESSAGE_X} y={REPLY_Y + 12} fontSize={12} fontWeight={700} className={PANE_TEXT}>
                PostHog
            </text>
            <Block x={MESSAGE_X + 56} y={REPLY_Y + 2} width={26} height={12} rx={2} />
            <Block x={MESSAGE_X} y={REPLY_Y + 22} width={220} height={10} />

            <Card x={MESSAGE_X} y={REPLY_Y + 42} width={400} height={210} rx={6} />
            <Block x={MESSAGE_X + 12} y={REPLY_Y + 54} width={120} height={10} />
            <Block x={MESSAGE_X + 12} y={REPLY_Y + 74} width={376} height={166} />
            <Block x={MESSAGE_X} y={REPLY_Y + 260} width={96} height={20} rx={4} />
        </>
    )
}
