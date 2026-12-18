import React, { useContext, useRef } from 'react'
import { useId } from 'components/UI/utils'
import { motion } from 'framer-motion'
import { ticks, useEventClock } from 'components/Home/DataStory/timeline'
import { DemoActive } from './active'
import { useCurrentProduct } from 'components/Products/ProductRedesign/context'
import { Block, Card, Chevron, Rule } from './Skeleton'
import { arrow, Note } from './Annotations'
import { WEB_BODY } from './WebDemo'
import { PANE_MUTED, PANE_RULE, PANE_TEXT, SLACK_REPLY } from './SlackDemo'
import { CLI_BODY, Output, Prompt, TERMINAL_MUTED, TERMINAL_RULE, TERMINAL_TEXT } from './CLIDemo'
import { CLAUDE_BUBBLE, CLAUDE_CARD, CLAUDE_STROKE, CLAUDE_TEXT, MCP_BODY } from './MCPDemo'

const { width, height, padding } = WEB_BODY
const RIGHT = width - padding

const FUNNEL_STEPS = [
    { name: 'Signed up', width: 96, users: 1240 },
    { name: 'Created project', width: 120, users: 1010 },
    { name: 'Invited teammate', width: 88, users: 290 },
].map((step, _, steps) => ({
    ...step,
    share: step.users / steps[0].users,
    conversion: `${Math.round((step.users / steps[0].users) * 100)}%`,
}))

type Box = { x: number; y: number; width: number; height: number }

const DATE: Box = { x: RIGHT - 120, y: 14, width: 120, height: 28 }

const GRID_TOP = 56
const GAP = 12
const MAIN_WIDTH = 360
const SIDE_X = padding + MAIN_WIDTH + GAP
const SIDE_WIDTH = RIGHT - SIDE_X
const LOWER_TOP = GRID_TOP + 260 + GAP
const LOWER_HEIGHT = height - padding - LOWER_TOP
const TILES: Record<'funnel' | 'users' | 'signups' | 'retention' | 'pages', Box & { title: string; at: number }> = {
    funnel: { x: padding, y: GRID_TOP, width: MAIN_WIDTH, height: 260, title: 'Signup funnel', at: 200 },
    users: { x: SIDE_X, y: GRID_TOP, width: SIDE_WIDTH, height: 124, title: 'Weekly active users', at: 500 },
    signups: { x: SIDE_X, y: GRID_TOP + 136, width: SIDE_WIDTH, height: 124, title: 'Signups', at: 800 },
    retention: { x: padding, y: LOWER_TOP, width: MAIN_WIDTH, height: LOWER_HEIGHT, title: 'Retention', at: 1100 },
    pages: { x: SIDE_X, y: LOWER_TOP, width: SIDE_WIDTH, height: LOWER_HEIGHT, title: 'Top pages', at: 1400 },
}
const { funnel, users, signups, retention, pages } = TILES

const SIGNUPS = [0.45, 0.62, 0.56, 0.7, 0.66, 0.38, 0.42]
const RETENTION = [
    { week: 'Nov 16', cohort: [1, 0.42, 0.35, 0.31, 0.29] },
    { week: 'Nov 23', cohort: [1, 0.44, 0.36, 0.32] },
    { week: 'Nov 30', cohort: [1, 0.47, 0.38] },
    { week: 'Dec 7', cohort: [1, 0.45] },
]
const PAGES = [
    { path: '/', views: 18420 },
    { path: '/docs', views: 9310 },
    { path: '/pricing', views: 6250 },
    { path: '/blog', views: 3140 },
]

const BARS_TOP = funnel.y + 56
const BARS_HEIGHT = 140
const BARS_BOTTOM = BARS_TOP + BARS_HEIGHT
const columnX = (index: number): number => funnel.x + 24 + index * 108

const LINE_BOTTOM = signups.y + signups.height - 16
const LINE_HEIGHT = signups.height - 52
const LINE_PATH = SIGNUPS.map((value, index) => {
    const x = signups.x + 12 + (index * (signups.width - 24)) / (SIGNUPS.length - 1)
    return `${index ? 'L' : 'M'} ${x} ${LINE_BOTTOM - value * LINE_HEIGHT}`
}).join(' ')

// After the tiles load, the notes read the dashboard one at a time, and each one stays.
const NOTES = [
    {
        at: 2200,
        x: users.x + 128,
        y: users.y + 64,
        rotate: -6,
        loop: { cx: users.x + 25, cy: users.y + 92, rx: 17, ry: 8 },
        path: arrow(
            { x: users.x + 138, y: users.y + 74 },
            { x: users.x + 96, y: users.y + 80 },
            { x: users.x + 48, y: users.y + 85 }
        ),
        text: 'growing!',
    },
    {
        at: 3400,
        x: columnX(2) + 8,
        y: BARS_TOP + 26,
        rotate: -4,
        path: arrow(
            { x: columnX(2) + 34, y: BARS_TOP + 38 },
            { x: columnX(2) + 52, y: BARS_TOP + 70 },
            { x: columnX(2) + 40, y: BARS_TOP + 100 }
        ),
        text: 'big drop',
    },
    {
        at: 4600,
        x: retention.x + 196,
        y: retention.y + 134,
        rotate: -3,
        path: arrow(
            { x: retention.x + 262, y: retention.y + 114 },
            { x: retention.x + 276, y: retention.y + 90 },
            { x: retention.x + 262, y: retention.y + 76 }
        ),
        text: '1 in 3 stick around',
    },
]

const END_MS = 5600
const BOUNDARIES = ticks(0, END_MS, 100)

const Tile = ({
    x,
    y,
    width: tileWidth,
    height: tileHeight,
    title,
    children,
}: Box & { title: string; children: React.ReactNode }) => (
    <motion.g initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <Card x={x} y={y} width={tileWidth} height={tileHeight} rx={6} />
        <text x={x + 12} y={y + 20} fontSize={11} fontWeight={600} className="fill-primary">
            {title}
        </text>
        {children}
    </motion.g>
)

export function ProductAnalyticsWebDemo(): JSX.Element {
    const current = useCurrentProduct()
    const ref = useRef<SVGGElement>(null)
    const hatchId = `funnel-drop-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
    const elapsed = useEventClock(ref, {
        loopMs: END_MS,
        boundaries: BOUNDARIES,
        restingMs: END_MS,
        loop: false,
        active: useContext(DemoActive),
    })

    const colorClass = `text-${current?.color}`
    const shown = (tile: keyof typeof TILES) => elapsed >= TILES[tile].at
    const pagesMax = PAGES[0].views

    return (
        <g ref={ref}>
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

            <text x={padding} y={33} fontSize={14} fontWeight={700} className="fill-primary">
                Growth dashboard
            </text>
            <Card {...DATE} />
            <text x={DATE.x + 10} y={DATE.y + 18} fontSize={11} className="fill-primary">
                Last 7 days
            </text>
            <Chevron x={DATE.x + DATE.width - 18} y={DATE.y + 12} />

            {shown('funnel') && (
                <Tile {...funnel}>
                    <text x={funnel.x + 12} y={funnel.y + 38} fontSize={10} className="fill-secondary">
                        Total conversion rate:{' '}
                        <tspan fontWeight={700} className="fill-primary">
                            {FUNNEL_STEPS[FUNNEL_STEPS.length - 1].conversion}
                        </tspan>
                    </text>
                    {FUNNEL_STEPS.map((step, index) => {
                        const x = columnX(index)
                        const barHeight = BARS_HEIGHT * step.share
                        return (
                            <g key={step.name}>
                                <rect x={x} y={BARS_TOP} width={80} height={BARS_HEIGHT} fill={`url(#${hatchId})`} />
                                <motion.rect
                                    x={x}
                                    width={80}
                                    rx={3}
                                    fill="currentColor"
                                    className={colorClass}
                                    initial={{ y: BARS_BOTTOM, height: 0 }}
                                    animate={{ y: BARS_BOTTOM - barHeight, height: barHeight }}
                                    transition={{ type: 'spring', stiffness: 120, damping: 18, delay: index * 0.1 }}
                                />
                                <text
                                    x={x}
                                    y={BARS_BOTTOM + 18}
                                    fontSize={11}
                                    fontWeight={600}
                                    className="fill-primary"
                                >
                                    {step.name}
                                </text>
                                <text x={x} y={BARS_BOTTOM + 34} fontSize={10} className="fill-secondary">
                                    {step.users.toLocaleString('en-US')} ({step.conversion})
                                </text>
                            </g>
                        )
                    })}
                </Tile>
            )}

            {shown('users') && (
                <Tile {...users}>
                    <text x={users.x + 12} y={users.y + 72} fontSize={32} fontWeight={700} className="fill-primary">
                        8,214
                    </text>
                    <text x={users.x + 12} y={users.y + 96} fontSize={10} className="fill-secondary">
                        <tspan fontWeight={700} className="fill-green">
                            +12%
                        </tspan>{' '}
                        vs. previous period
                    </text>
                </Tile>
            )}

            {shown('signups') && (
                <Tile {...signups}>
                    <Rule x1={signups.x + 12} x2={signups.x + signups.width - 12} y1={LINE_BOTTOM} y2={LINE_BOTTOM} />
                    <motion.path
                        d={LINE_PATH}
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
                </Tile>
            )}

            {shown('retention') && (
                <Tile {...retention}>
                    {RETENTION.map(({ week, cohort }, row) => (
                        <g key={week}>
                            <text
                                x={retention.x + 12}
                                y={retention.y + 48 + row * 24}
                                fontSize={10}
                                className="fill-primary"
                            >
                                {week}
                            </text>
                            {cohort.map((value, column) => {
                                const x = retention.x + 72 + column * 56
                                const y = retention.y + 34 + row * 24
                                return (
                                    <g key={column}>
                                        <motion.rect
                                            x={x}
                                            y={y}
                                            width={52}
                                            height={20}
                                            rx={3}
                                            fill="currentColor"
                                            className={colorClass}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 0.15 + value * 0.75 }}
                                            transition={{ duration: 0.4, delay: (row + column) * 0.04 }}
                                        />
                                        <text
                                            x={x + 26}
                                            y={y + 14}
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
                    ))}
                </Tile>
            )}

            {shown('pages') && (
                <Tile {...pages}>
                    {PAGES.map(({ path, views }, index) => {
                        const y = pages.y + 34 + index * 26
                        return (
                            <g key={path}>
                                <motion.rect
                                    x={pages.x + 12}
                                    y={y}
                                    height={20}
                                    rx={3}
                                    fill="currentColor"
                                    opacity={0.15}
                                    className={colorClass}
                                    initial={{ width: 0 }}
                                    animate={{ width: ((pages.width - 24) * views) / pagesMax }}
                                    transition={{ duration: 0.5, ease: 'easeOut' }}
                                />
                                <text x={pages.x + 18} y={y + 14} fontSize={10} className="fill-primary">
                                    {path}
                                </text>
                                <text
                                    x={pages.x + pages.width - 18}
                                    y={y + 14}
                                    fontSize={10}
                                    textAnchor="end"
                                    className="fill-secondary"
                                >
                                    {views.toLocaleString('en-US')}
                                </text>
                            </g>
                        )
                    })}
                </Tile>
            )}

            {NOTES.filter(({ at }) => elapsed >= at).map(({ at, text, ...note }) => (
                <Note key={at} {...note}>
                    {text}
                </Note>
            ))}
        </g>
    )
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const BROWSERS = [
    { name: 'Other browsers', values: [0.62, 0.65, 0.6, 0.64, 0.66, 0.58, 0.61], opacity: 0.35 },
    { name: 'Mobile Safari', values: [0.48, 0.2, 0.06, 0.07, 0.05, 0.06, 0.05], opacity: 1 },
]

const REPLY_CHART_TOP = 56
const REPLY_CHART_HEIGHT = 92

/** PostHog's reply in the Slack thread: a line of text, signups by browser as a chart, and the cause of the drop. */
export function ProductAnalyticsSlackReply(): JSX.Element {
    const current = useCurrentProduct()
    const { width: replyWidth } = SLACK_REPLY
    const chartBottom = REPLY_CHART_TOP + REPLY_CHART_HEIGHT
    const dayX = (index: number) => 16 + (index * (replyWidth - 32)) / (DAYS.length - 1)

    return (
        <>
            <motion.text initial={{ opacity: 0 }} animate={{ opacity: 1 }} y={12} fontSize={12} className={PANE_TEXT}>
                Here&apos;s signups by browser, last 7 days
            </motion.text>
            <motion.g initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                <rect
                    y={22}
                    width={replyWidth}
                    height={180}
                    rx={6}
                    fill="none"
                    className={PANE_RULE}
                    vectorEffect="non-scaling-stroke"
                />
                <text x={12} y={40} fontSize={11} fontWeight={700} className={PANE_TEXT}>
                    Signups
                </text>
                <line
                    x1={12}
                    x2={replyWidth - 12}
                    y1={chartBottom}
                    y2={chartBottom}
                    className={PANE_RULE}
                    vectorEffect="non-scaling-stroke"
                />
                {BROWSERS.map(({ name, values, opacity }, index) => (
                    <motion.path
                        key={name}
                        d={values
                            .map(
                                (value, day) =>
                                    `${day ? 'L' : 'M'} ${dayX(day)} ${chartBottom - value * REPLY_CHART_HEIGHT}`
                            )
                            .join(' ')}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        strokeLinejoin="round"
                        strokeLinecap="round"
                        opacity={opacity}
                        className={`text-${current?.color}`}
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.8, delay: 0.5 + index * 0.3 }}
                    />
                ))}
                {DAYS.map((day, index) => (
                    <text
                        key={day}
                        x={dayX(index)}
                        y={chartBottom + 14}
                        fontSize={8}
                        textAnchor="middle"
                        className={PANE_MUTED}
                    >
                        {day}
                    </text>
                ))}
                {BROWSERS.map(({ name, opacity }, index) => (
                    <g key={name} transform={`translate(${12 + index * 104} ${chartBottom + 36})`}>
                        <rect
                            y={-6}
                            width={10}
                            height={4}
                            rx={2}
                            fill="currentColor"
                            opacity={opacity}
                            className={`text-${current?.color}`}
                        />
                        <text x={14} fontSize={9} className={PANE_TEXT}>
                            {name}
                        </text>
                    </g>
                ))}
            </motion.g>
            <motion.text
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.8 }}
                y={224}
                fontSize={12}
                className={PANE_TEXT}
            >
                <tspan fontWeight={700}>It&apos;s all mobile Safari.</tspan> Tuesday&apos;s release
                <tspan x={0} dy={16}>
                    changed the mobile signup form.
                </tspan>
            </motion.text>
        </>
    )
}

const TABLE_TOP = 64
const ROW_HEIGHT = 24
const USERS_RIGHT = CLI_BODY.padding + 300
const CONVERSION_RIGHT = CLI_BODY.padding + 440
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
                            {users.toLocaleString('en-US')}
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
