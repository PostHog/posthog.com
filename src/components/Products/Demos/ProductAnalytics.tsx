import React, { useContext, useRef } from 'react'
import { useId } from 'components/UI/utils'
import { AnimatePresence, motion } from 'framer-motion'
import { ticks, useEventClock } from 'components/Home/DataStory/timeline'
import { DemoActive } from './active'
import { useCurrentProduct } from 'components/Products/ProductRedesign/context'
import { Background, Block, Card, Chevron, Rule } from './Skeleton'
import { arrow, Note } from './Annotations'
import { Pointer } from './Pointer'
import { WEB_BODY } from './WebDemo'
import { PANE_MUTED, PANE_RULE, PANE_TEXT, SLACK_REPLY } from './SlackDemo'
import { CLI_BODY, Output, Prompt, TERMINAL_MUTED, TERMINAL_RULE, TERMINAL_TEXT } from './CLIDemo'
import { CLAUDE_BUBBLE, CLAUDE_CARD, CLAUDE_STROKE, CLAUDE_TEXT, MCP_BODY } from './MCPDemo'

const { width, height, padding } = WEB_BODY
const RIGHT = width - padding
const GRID_TOP = 56
const LEFT_WIDTH = 228
const CHART_X = padding + LEFT_WIDTH + 12
const TAB_WIDTHS = [44, 48, 56, 64, 60, 52]
const CURRENT_TAB = 1

const FUNNEL_STEPS = [
    { name: 'Pageview', width: 96, users: 4210 },
    { name: 'Signed up', width: 120, users: 2610 },
    { name: 'Subscribed', width: 88, users: 1431 },
].map((step, index, steps) => ({
    ...step,
    share: step.users / steps[0].users,
    conversion: `${Math.round((step.users / steps[0].users) * 100)}%`,
    dropped: index > 0 ? steps[index - 1].users - step.users : 0,
}))

const END_MS = 9000
const CURSOR_HIDES_AT = 7600
const DROP_NOTE_AT = 7800
const BOUNDARIES = ticks(0, END_MS, 100)

// Each step after the first is added, then its event is searched for and picked, as in the funnel docs.
const PICKS = [
    { query: 'signed', add: 1500, open: 2300, typeAt: 2500, pick: 3700 },
    { query: 'subscr', add: 5000, open: 5700, typeAt: 5900, pick: 7000 },
]

const ROWS_TOP = GRID_TOP + 32
const ROW_PITCH = 40
const rowY = (index: number): number => ROWS_TOP + index * ROW_PITCH
const addStepY = (rows: number): number => rowY(rows) + 18
const popoverY = (index: number): number => rowY(index) + 34

const CURSOR_START = { x: 180, y: 300 }
const CURSOR_MOVES = [
    { at: 700, press: 1500, x: 64, y: addStepY(1) },
    { at: 1900, press: 2300, x: 120, y: rowY(1) + 18 },
    { at: 3200, press: 3700, x: 100, y: popoverY(1) + 51 },
    { at: 4300, press: 5000, x: 64, y: addStepY(2) },
    { at: 5300, press: 5700, x: 120, y: rowY(2) + 18 },
    { at: 6500, press: 7000, x: 100, y: popoverY(2) + 51 },
]

const BARS_TOP = GRID_TOP + 88
const BARS_HEIGHT = 170
const BARS_BOTTOM = BARS_TOP + BARS_HEIGHT
const BARS_X = CHART_X + 44
const COLUMN_WIDTH = 80
const columnX = (index: number): number => BARS_X + index * (COLUMN_WIDTH + 24)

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

    const rows = 1 + PICKS.filter(({ add }) => elapsed >= add + 100).length
    const picked = PICKS.filter(({ pick }) => elapsed >= pick + 100).length
    const bars = 1 + PICKS.filter(({ pick }) => elapsed >= pick + 400).length
    const openIndex = PICKS.findIndex(({ open, pick }) => elapsed >= open && elapsed < pick + 100)
    const open = PICKS[openIndex]
    const typed = open ? open.query.slice(0, Math.max(0, Math.floor((elapsed - open.typeAt) / 100) + 1)) : ''
    const panelHeight = 32 + rows * ROW_PITCH + 36
    const addHovered = PICKS.some(({ add }) => elapsed >= add - 500 && elapsed < add + 100)
    const colorClass = `text-${current?.color}`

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

            {TAB_WIDTHS.map((tabWidth, index) => {
                const x = padding + TAB_WIDTHS.slice(0, index).reduce((sum, w) => sum + w + 20, 0)
                return index === CURRENT_TAB ? (
                    <g key={index}>
                        <text x={x} y={28} fontSize={12} fontWeight={600} className="fill-primary">
                            Funnels
                        </text>
                        <rect x={x} y={38} width={tabWidth} height={2} className="fill-red" />
                    </g>
                ) : (
                    <Block key={index} x={x} y={20} width={tabWidth} height={8} />
                )
            })}
            <Rule x1={padding} x2={RIGHT} y1={40} y2={40} />

            <motion.rect
                x={padding}
                y={GRID_TOP}
                width={LEFT_WIDTH}
                rx={6}
                initial={false}
                animate={{ height: panelHeight }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                fill="none"
                className="stroke-border"
                vectorEffect="non-scaling-stroke"
            />
            <text x={padding + 12} y={GRID_TOP + 20} fontSize={12} fontWeight={600} className="fill-primary">
                Query Steps
            </text>
            <Block x={LEFT_WIDTH - 60} y={GRID_TOP + 11} width={68} height={12} />
            {Array.from({ length: rows }, (_, index) => {
                const y = rowY(index)
                const name = index === 0 || index <= picked ? FUNNEL_STEPS[index].name : FUNNEL_STEPS[0].name
                const pick = PICKS[index - 1]?.pick ?? -Infinity
                const justPicked = elapsed >= pick + 100 && elapsed < pick + 1000
                return (
                    <motion.g
                        key={index}
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25 }}
                    >
                        <motion.rect
                            x={padding + 4}
                            y={y + 1}
                            width={LEFT_WIDTH - 8}
                            height={34}
                            rx={4}
                            fill="currentColor"
                            className={colorClass}
                            initial={false}
                            animate={{ opacity: justPicked ? 0.12 : 0 }}
                        />
                        <circle cx={padding + 20} cy={y + 18} r={9} className="fill-accent" />
                        <text
                            x={padding + 20}
                            y={y + 22}
                            fontSize={10}
                            fontWeight={600}
                            textAnchor="middle"
                            className="fill-primary"
                        >
                            {index + 1}
                        </text>
                        <Card x={padding + 36} y={y + 5} width={148} height={26} />
                        <text x={padding + 46} y={y + 22} fontSize={12} className="fill-primary">
                            {name}
                        </text>
                        <Chevron x={padding + 168} y={y + 16} />
                        <Block x={padding + 194} y={y + 12} width={12} height={12} />
                        <Block x={padding + 210} y={y + 12} width={12} height={12} />
                    </motion.g>
                )
            })}
            <motion.g
                initial={false}
                animate={{ y: addStepY(rows) + 4 }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            >
                <motion.rect
                    x={padding + 6}
                    y={-16}
                    width={84}
                    height={24}
                    rx={4}
                    className="fill-accent"
                    initial={false}
                    animate={{ opacity: addHovered ? 1 : 0 }}
                    transition={{ duration: 0.15 }}
                />
                <text x={padding + 14} fontSize={12} fontWeight={600} className="fill-primary">
                    + Add step
                </text>
            </motion.g>

            <Card x={CHART_X} y={GRID_TOP} width={RIGHT - CHART_X} height={height - GRID_TOP - padding} rx={6} />
            <Card x={CHART_X + 12} y={GRID_TOP + 12} width={92} height={24} />
            <text x={CHART_X + 22} y={GRID_TOP + 28} fontSize={11} className="fill-primary">
                Last 7 days
            </text>
            <Card x={RIGHT - 108} y={GRID_TOP + 12} width={96} height={24} />
            <text x={RIGHT - 98} y={GRID_TOP + 28} fontSize={11} className="fill-primary">
                Left to right
            </text>
            <Rule x1={CHART_X} x2={RIGHT} y1={GRID_TOP + 48} y2={GRID_TOP + 48} />

            {bars < 2 ? (
                <g>
                    <text
                        x={(CHART_X + RIGHT) / 2}
                        y={BARS_TOP + 60}
                        fontSize={14}
                        fontWeight={700}
                        textAnchor="middle"
                        className="fill-primary"
                    >
                        Add another step!
                    </text>
                    <Block x={(CHART_X + RIGHT) / 2 - 100} y={BARS_TOP + 74} width={200} height={8} />
                    <Card x={(CHART_X + RIGHT) / 2 - 60} y={BARS_TOP + 96} width={120} height={28} />
                    <text
                        x={(CHART_X + RIGHT) / 2}
                        y={BARS_TOP + 114}
                        fontSize={12}
                        textAnchor="middle"
                        className="fill-primary"
                    >
                        + Add funnel step
                    </text>
                </g>
            ) : (
                <g>
                    <text x={CHART_X + 12} y={GRID_TOP + 68} fontSize={11} className="fill-secondary">
                        Total conversion rate:{' '}
                        <tspan fontWeight={700} className="fill-primary">
                            {FUNNEL_STEPS[bars - 1].conversion}
                        </tspan>
                    </text>
                    {[0, 0.5, 1].map((share) => {
                        const y = BARS_BOTTOM - BARS_HEIGHT * share
                        return (
                            <g key={share}>
                                <text x={BARS_X - 8} y={y + 3} fontSize={9} textAnchor="end" className="fill-muted">
                                    {share * 100}%
                                </text>
                                <Rule x1={BARS_X} x2={RIGHT - 12} y1={y} y2={y} dashed={share > 0} />
                            </g>
                        )
                    })}
                    {FUNNEL_STEPS.slice(0, bars).map((step, index) => {
                        const x = columnX(index)
                        const barHeight = BARS_HEIGHT * step.share
                        return (
                            <g key={step.name}>
                                <motion.rect
                                    x={x}
                                    y={BARS_TOP}
                                    width={COLUMN_WIDTH}
                                    height={BARS_HEIGHT - barHeight}
                                    fill={`url(#${hatchId})`}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.4 }}
                                />
                                <motion.rect
                                    x={x}
                                    width={COLUMN_WIDTH}
                                    rx={3}
                                    fill="currentColor"
                                    className={colorClass}
                                    initial={{ y: BARS_BOTTOM, height: 0 }}
                                    animate={{ y: BARS_BOTTOM - barHeight, height: barHeight }}
                                    transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                                />
                                <motion.g
                                    initial={{ opacity: 0, y: 4 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.2 }}
                                >
                                    <rect
                                        x={x}
                                        y={BARS_BOTTOM + 10}
                                        width={14}
                                        height={14}
                                        rx={3}
                                        className="fill-accent"
                                    />
                                    <text
                                        x={x + 7}
                                        y={BARS_BOTTOM + 21}
                                        fontSize={9}
                                        fontWeight={600}
                                        textAnchor="middle"
                                        className="fill-primary"
                                    >
                                        {index + 1}
                                    </text>
                                    <text
                                        x={x + 19}
                                        y={BARS_BOTTOM + 21}
                                        fontSize={11}
                                        fontWeight={600}
                                        className="fill-primary"
                                    >
                                        {step.name}
                                    </text>
                                    <text x={x} y={BARS_BOTTOM + 40} fontSize={10} className="fill-secondary">
                                        <tspan className="fill-green">→</tspan> {step.users.toLocaleString('en-US')} (
                                        {step.conversion})
                                    </text>
                                    {step.dropped > 0 && (
                                        <text x={x} y={BARS_BOTTOM + 56} fontSize={10} className="fill-secondary">
                                            <tspan className="fill-red">↘</tspan> {step.dropped.toLocaleString('en-US')}
                                        </text>
                                    )}
                                </motion.g>
                            </g>
                        )
                    })}
                </g>
            )}

            <AnimatePresence>
                {open && (
                    <motion.g
                        key={openIndex}
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.15 }}
                        className="drop-shadow-lg"
                    >
                        <Background x={padding + 36} y={popoverY(openIndex + 1)} width={196} height={116} />
                        <Card x={padding + 36} y={popoverY(openIndex + 1)} width={196} height={116} rx={6} />
                        <Card x={padding + 44} y={popoverY(openIndex + 1) + 8} width={180} height={24} />
                        <circle
                            cx={padding + 56}
                            cy={popoverY(openIndex + 1) + 19}
                            r={4}
                            fill="none"
                            strokeWidth={1.5}
                            className="stroke-muted"
                        />
                        <path
                            d={`M${padding + 59} ${popoverY(openIndex + 1) + 22} l3 3`}
                            strokeWidth={1.5}
                            strokeLinecap="round"
                            className="stroke-muted"
                        />
                        <text
                            x={padding + 68}
                            y={popoverY(openIndex + 1) + 24}
                            fontSize={12}
                            className={typed ? 'fill-primary' : 'fill-muted'}
                        >
                            {typed || 'Search events'}
                        </text>
                        {typed.length >= 2 ? (
                            <>
                                <motion.rect
                                    x={padding + 44}
                                    y={popoverY(openIndex + 1) + 40}
                                    width={180}
                                    height={22}
                                    rx={4}
                                    fill="currentColor"
                                    className={colorClass}
                                    initial={false}
                                    animate={{ opacity: elapsed >= open.pick - 300 ? 0.15 : 0 }}
                                />
                                <text
                                    x={padding + 52}
                                    y={popoverY(openIndex + 1) + 55}
                                    fontSize={12}
                                    className="fill-primary"
                                >
                                    <tspan fontWeight={700}>
                                        {FUNNEL_STEPS[openIndex + 1].name.slice(0, typed.length)}
                                    </tspan>
                                    {FUNNEL_STEPS[openIndex + 1].name.slice(typed.length)}
                                </text>
                                <Block x={padding + 52} y={popoverY(openIndex + 1) + 73} width={88} height={8} />
                            </>
                        ) : (
                            [96, 72, 110].map((barWidth, index) => (
                                <Block
                                    key={index}
                                    x={padding + 52}
                                    y={popoverY(openIndex + 1) + 47 + index * 22}
                                    width={barWidth}
                                    height={8}
                                />
                            ))
                        )}
                    </motion.g>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {elapsed >= 300 && elapsed < 1300 && (
                    <Note
                        key="steps"
                        x={padding + 44}
                        y={addStepY(1) + 46}
                        rotate={-4}
                        path={arrow(
                            { x: padding + 40, y: addStepY(1) + 36 },
                            { x: padding + 22, y: addStepY(1) + 32 },
                            { x: padding + 26, y: addStepY(1) + 10 }
                        )}
                    >
                        add each step
                    </Note>
                )}
                {elapsed >= DROP_NOTE_AT && (
                    <Note
                        key="drop"
                        x={columnX(1) - 8}
                        y={BARS_BOTTOM + 104}
                        rotate={-3}
                        loop={{ cx: columnX(1) + 19, cy: BARS_BOTTOM + 52, rx: 28, ry: 10 }}
                        path={arrow(
                            { x: columnX(1) + 4, y: BARS_BOTTOM + 86 },
                            { x: columnX(1) + 2, y: BARS_BOTTOM + 74 },
                            { x: columnX(1) + 10, y: BARS_BOTTOM + 65 }
                        )}
                    >
                        where people drop off
                    </Note>
                )}
            </AnimatePresence>

            <Pointer
                elapsed={elapsed}
                moves={CURSOR_MOVES}
                start={CURSOR_START}
                visible={elapsed >= 600 && elapsed < CURSOR_HIDES_AT}
                className={colorClass}
            />
        </g>
    )
}

const REPLY_BARS_TOP = 48
const REPLY_BARS_HEIGHT = 120
const REPLY_COLUMN = 56
const REPLY_GAP = 18

/** PostHog's reply in the Slack thread: a line of text, the funnel as a chart, and what it shows. */
export function ProductAnalyticsSlackReply(): JSX.Element {
    const current = useCurrentProduct()
    const { width: replyWidth } = SLACK_REPLY
    const barsBottom = REPLY_BARS_TOP + REPLY_BARS_HEIGHT
    const last = FUNNEL_STEPS[FUNNEL_STEPS.length - 1]

    return (
        <>
            <motion.text initial={{ opacity: 0 }} animate={{ opacity: 1 }} y={12} fontSize={12} className={PANE_TEXT}>
                Here&apos;s the signup funnel, last 7 days
            </motion.text>
            <motion.g initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                <rect
                    y={22}
                    width={replyWidth}
                    height={194}
                    rx={6}
                    fill="none"
                    className={PANE_RULE}
                    vectorEffect="non-scaling-stroke"
                />
                <text x={12} y={40} fontSize={11} fontWeight={700} className={PANE_TEXT}>
                    Signup funnel
                </text>
                {FUNNEL_STEPS.map((step, index) => {
                    const x = 16 + index * (REPLY_COLUMN + REPLY_GAP)
                    const barHeight = REPLY_BARS_HEIGHT * step.share
                    return (
                        <g key={step.name}>
                            <rect
                                x={x}
                                y={REPLY_BARS_TOP}
                                width={REPLY_COLUMN}
                                height={REPLY_BARS_HEIGHT}
                                rx={2}
                                fill="currentColor"
                                opacity={0.15}
                                className={`text-${current?.color}`}
                            />
                            <motion.rect
                                x={x}
                                width={REPLY_COLUMN}
                                rx={2}
                                fill="currentColor"
                                className={`text-${current?.color}`}
                                initial={{ y: barsBottom, height: 0 }}
                                animate={{ y: barsBottom - barHeight, height: barHeight }}
                                transition={{ type: 'spring', stiffness: 120, damping: 18, delay: 0.5 + index * 0.25 }}
                            />
                            <text x={x} y={barsBottom + 16} fontSize={9} fontWeight={600} className={PANE_TEXT}>
                                {step.name}
                            </text>
                            <text x={x} y={barsBottom + 30} fontSize={9} className={PANE_MUTED}>
                                {step.users.toLocaleString('en-US')} ({step.conversion})
                            </text>
                        </g>
                    )
                })}
            </motion.g>
            <motion.text
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.6 }}
                y={238}
                fontSize={12}
                className={PANE_TEXT}
            >
                <tspan fontWeight={700}>{last.conversion}</tspan> of visitors made it to {last.name}.
                <tspan x={0} dy={16}>
                    Most drop off before {FUNNEL_STEPS[1].name}.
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
