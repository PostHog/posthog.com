import React from 'react'
import { useCurrentProduct } from 'components/Products/ProductRedesign/context'
import { Block, Card } from './Skeleton'
import { WEB_BODY } from './WebDemo'
import { Mention, PANE_TEXT, SLACK_BODY } from './SlackDemo'
import { CLI_BODY, Output, Prompt, TERMINAL_MUTED, TERMINAL_RULE, TERMINAL_TEXT } from './CLIDemo'
import { CLAUDE_BUBBLE, CLAUDE_CARD, CLAUDE_STROKE, CLAUDE_TEXT, MCP_BODY } from './MCPDemo'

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

const TABLE_TOP = 64
const ROW_HEIGHT = 24
const USERS_RIGHT = CLI_BODY.padding + 300
const CONVERSION_RIGHT = CLI_BODY.padding + 440
const FUNNEL_STEPS = [
    { width: 96, users: '4,210', conversion: '100%' },
    { width: 120, users: '2,610', conversion: '62%' },
    { width: 88, users: '1,431', conversion: '34%' },
]

export function ProductAnalyticsCLIDemo(): JSX.Element {
    const rowsBottom = TABLE_TOP + 46 + (FUNNEL_STEPS.length - 1) * ROW_HEIGHT

    return (
        <>
            <Prompt y={32}>
                <text x={0} y={32} fontSize={13} className={TERMINAL_TEXT}>
                    hog query run
                </text>
                <Output x={112} y={23} width={240} />
            </Prompt>

            <text x={CLI_BODY.padding} y={TABLE_TOP + 12} fontSize={13} className={TERMINAL_MUTED}>
                step
            </text>
            <text x={USERS_RIGHT} y={TABLE_TOP + 12} fontSize={13} textAnchor="end" className={TERMINAL_MUTED}>
                users
            </text>
            <text x={CONVERSION_RIGHT} y={TABLE_TOP + 12} fontSize={13} textAnchor="end" className={TERMINAL_MUTED}>
                conversion
            </text>
            <line
                x1={CLI_BODY.padding}
                x2={CONVERSION_RIGHT}
                y1={TABLE_TOP + 22}
                y2={TABLE_TOP + 22}
                className={TERMINAL_RULE}
                vectorEffect="non-scaling-stroke"
            />
            {FUNNEL_STEPS.map(({ width, users, conversion }, index) => {
                const y = TABLE_TOP + 46 + index * ROW_HEIGHT
                return (
                    <g key={index}>
                        <Output x={CLI_BODY.padding} y={y - 9} width={width} />
                        <text x={USERS_RIGHT} y={y} fontSize={13} textAnchor="end" className={TERMINAL_TEXT}>
                            {users}
                        </text>
                        <text x={CONVERSION_RIGHT} y={y} fontSize={13} textAnchor="end" className={TERMINAL_TEXT}>
                            {conversion}
                        </text>
                    </g>
                )
            })}

            <Prompt y={rowsBottom + 40}>
                <rect x={0} y={rowsBottom + 28} width={8} height={15} className="fill-[#EDEDED]" />
            </Prompt>
        </>
    )
}

const TOOLS_Y = 56
const TOOL_WIDTHS = [120, 96]
const APP_Y = TOOLS_Y + 28 + TOOL_WIDTHS.length * 24 + 12
const CHART_TOP = APP_Y + 32
const CHART_HEIGHT = 92
const BAR_WIDTH = 120

export function ProductAnalyticsMCPDemo(): JSX.Element {
    const current = useCurrentProduct()
    const CurrentIcon = current?.Icon
    const appBottom = CHART_TOP + CHART_HEIGHT + 38

    return (
        <>
            <rect x={MCP_BODY.width - 290} y={12} width={290} height={32} rx={12} className={CLAUDE_BUBBLE} />
            <text x={MCP_BODY.width - 276} y={32} fontSize={13} className={CLAUDE_TEXT}>
                Build a signup funnel for last week
            </text>

            <rect
                y={TOOLS_Y}
                width={MCP_BODY.width}
                height={28 + TOOL_WIDTHS.length * 24 + 4}
                rx={8}
                fill="none"
                className={CLAUDE_STROKE}
                vectorEffect="non-scaling-stroke"
            />
            {CurrentIcon && (
                <CurrentIcon x={12} y={TOOLS_Y + 7} width={14} height={14} className={`text-${current.color}`} />
            )}
            <text x={32} y={TOOLS_Y + 18} fontSize={12} className={CLAUDE_TEXT}>
                <tspan fontWeight={600}>PostHog</tspan>
                <tspan className="opacity-60"> · 2 of 2 tools used</tspan>
            </text>
            <line
                x2={MCP_BODY.width}
                y1={TOOLS_Y + 28}
                y2={TOOLS_Y + 28}
                className={CLAUDE_STROKE}
                vectorEffect="non-scaling-stroke"
            />
            {TOOL_WIDTHS.map((toolWidth, index) => {
                const y = TOOLS_Y + 28 + index * 24
                return (
                    <g key={index}>
                        <Block x={12} y={y + 9} width={toolWidth} height={8} />
                        <path
                            d={`M${MCP_BODY.width - 24} ${y + 13} l3 3 l6 -6`}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                            className="text-green"
                        />
                    </g>
                )
            })}

            <rect
                y={APP_Y}
                width={MCP_BODY.width}
                height={appBottom - APP_Y}
                rx={12}
                className={CLAUDE_CARD}
                vectorEffect="non-scaling-stroke"
            />
            <Block x={12} y={APP_Y + 12} width={120} height={8} />
            {FUNNEL_STEPS.map(({ conversion }, index) => {
                const x = 24 + index * (BAR_WIDTH + 40)
                const barHeight = (CHART_HEIGHT * parseInt(conversion)) / 100
                return (
                    <g key={index}>
                        <Block x={x} y={CHART_TOP} width={BAR_WIDTH} height={CHART_HEIGHT} rx={2} />
                        <rect
                            x={x}
                            y={CHART_TOP + CHART_HEIGHT - barHeight}
                            width={BAR_WIDTH}
                            height={barHeight}
                            rx={2}
                            fill="currentColor"
                            className={`text-${current?.color}`}
                        />
                    </g>
                )
            })}
            <line
                x2={MCP_BODY.width}
                y1={appBottom - 26}
                y2={appBottom - 26}
                className={CLAUDE_STROKE}
                vectorEffect="non-scaling-stroke"
            />
            <text
                x={MCP_BODY.width - 12}
                y={appBottom - 9}
                fontSize={11}
                textAnchor="end"
                textDecoration="underline"
                className={`${CLAUDE_TEXT} opacity-80`}
            >
                View in PostHog
            </text>

            <Block x={0} y={appBottom + 14} width={360} height={8} />
            <Block x={0} y={appBottom + 30} width={240} height={8} />
        </>
    )
}
