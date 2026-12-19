import React, { useContext, useRef } from 'react'
import { motion } from 'framer-motion'
import { ticks, useEventClock } from 'components/Home/DataStory/timeline'
import { DemoActive, DemoResting } from './active'
import { useCurrentProduct } from 'components/Products/ProductRedesign/context'
import { Card, Chevron } from './Skeleton'
import { BarList, barListHeight, FunnelBars, funnelColumnX, RetentionGrid, TrendLine } from './Charts'
import { arrow, Note } from './Annotations'
import { WEB_BODY } from './WebDemo'
import { PANE_MUTED, PANE_RULE, PANE_TEXT, SLACK_REPLY } from './SlackDemo'
import { CLI_BODY, Prompt, TERMINAL_MUTED, TERMINAL_RULE, TERMINAL_TEXT } from './CLIDemo'
import { CLAUDE_CARD, CLAUDE_STROKE, CLAUDE_TEXT, MCP_BODY } from './MCPDemo'

const { width, height, padding } = WEB_BODY
const RIGHT = width - padding

const FUNNEL_STEPS = [
    { name: 'Signed up', users: 1240 },
    { name: 'Created project', users: 1010 },
    { name: 'Invited teammate', users: 290 },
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
const columnX = (index: number): number => funnelColumnX(funnel.x, index)
const FUNNEL_BARS = FUNNEL_STEPS.map(({ name, share, users, conversion }) => ({
    name,
    share,
    detail: `${users.toLocaleString('en-US')} (${conversion})`,
}))

const LINE_HEIGHT = signups.height - 52
const LINE_BOX = { x: signups.x, y: signups.y + 36, width: signups.width, height: LINE_HEIGHT }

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
    const elapsed = useEventClock(ref, {
        loopMs: END_MS,
        boundaries: BOUNDARIES,
        restingMs: END_MS,
        loop: false,
        active: useContext(DemoActive),
        rest: useContext(DemoResting),
    })

    const colorClass = `text-${current?.color}`
    const shown = (tile: keyof typeof TILES) => elapsed >= TILES[tile].at
    const pagesMax = PAGES[0].views

    return (
        <g ref={ref}>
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
                    <FunnelBars
                        x={funnel.x}
                        y={BARS_TOP}
                        height={BARS_HEIGHT}
                        steps={FUNNEL_BARS}
                        colorClass={colorClass}
                    />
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
                    <TrendLine {...LINE_BOX} values={SIGNUPS} colorClass={colorClass} />
                </Tile>
            )}

            {shown('retention') && (
                <Tile {...retention}>
                    <RetentionGrid
                        x={retention.x + 12}
                        y={retention.y + 34}
                        rows={RETENTION.map(({ week, cohort }) => ({ label: week, cohort }))}
                        colorClass={colorClass}
                    />
                </Tile>
            )}

            {shown('pages') && (
                <Tile {...pages}>
                    <BarList
                        x={pages.x + 12}
                        y={pages.y + 34}
                        width={pages.width - 24}
                        rows={PAGES.map(({ path, views }) => ({
                            label: path,
                            share: views / pagesMax,
                            value: views.toLocaleString('en-US'),
                        }))}
                        colorClass={colorClass}
                    />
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
const LEGEND_STEP = 104
// SVG text can't be measured before it renders, so the legend's width is estimated from the average
// width of a character at 9 units.
const LEGEND_CHAR_WIDTH = 4.8

/** PostHog's reply in the Slack thread: a line of text, signups by browser as a chart, and the cause of the drop. */
export function ProductAnalyticsSlackReply(): JSX.Element {
    const current = useCurrentProduct()
    const { width: replyWidth } = SLACK_REPLY
    const chartBottom = REPLY_CHART_TOP + REPLY_CHART_HEIGHT
    const dayX = (index: number) => 16 + (index * (replyWidth - 32)) / (DAYS.length - 1)
    const lastName = BROWSERS[BROWSERS.length - 1].name
    const legendWidth = (BROWSERS.length - 1) * LEGEND_STEP + 14 + lastName.length * LEGEND_CHAR_WIDTH
    const legendX = (replyWidth - legendWidth) / 2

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
                    <g key={name} transform={`translate(${legendX + index * LEGEND_STEP} ${chartBottom + 33})`}>
                        <rect
                            y={-2}
                            width={10}
                            height={4}
                            rx={2}
                            fill="currentColor"
                            opacity={opacity}
                            className={`text-${current?.color}`}
                        />
                        <text x={14} fontSize={9} dominantBaseline="central" className={PANE_TEXT}>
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

// An engineer checks from the terminal that their fix for Tuesday's checkout bug worked. The query is typed
// inside the quotes over several lines, so each line after the first starts at the shell's `>` prompt.
const COMMAND = [
    'hog query run "',
    'SELECT toDate(timestamp) AS day, count() AS checkouts',
    'FROM events',
    "WHERE event = 'checkout_completed'",
    '  AND timestamp >= now() - INTERVAL 7 DAY',
    'GROUP BY day',
    'ORDER BY day"',
]
const CHECKOUTS_BY_DAY = [
    { day: '2026-12-07', checkouts: 842 },
    { day: '2026-12-08', checkouts: 311 },
    { day: '2026-12-09', checkouts: 97 },
    { day: '2026-12-10', checkouts: 104 },
    { day: '2026-12-11', checkouts: 829 },
    { day: '2026-12-12', checkouts: 801 },
    { day: '2026-12-13', checkouts: 856 },
]
// The terminal font is monospaced, so the cursor's place comes from the character count.
const CHAR_WIDTH = 7.8
const TERMINAL_LINE = 20
// The query is long, so it types faster than the Slack prompt to keep the demo close to the others' length.
const CHAR_MS = 16
const LINE_PAUSE_MS = 100
/** When each character of the command is typed: one at a time, with a pause at each line break. */
const TYPE_TIMES = COMMAND.flatMap((line, lineIndex) => {
    const before = COMMAND.slice(0, lineIndex).join('').length
    return line.split('').map((_, index) => 600 + (before + index) * CHAR_MS + lineIndex * LINE_PAUSE_MS)
})
const RUN_AT = TYPE_TIMES[TYPE_TIMES.length - 1] + 400
const ROWS_AT = RUN_AT + 700
const ROW_MS = 110
const ROW_TIMES = CHECKOUTS_BY_DAY.map((_, index) => ROWS_AT + index * ROW_MS)
const DONE_AT = ROWS_AT + CHECKOUTS_BY_DAY.length * ROW_MS
const CLI_END_MS = DONE_AT + 3100

const COMMAND_Y = 32
const HEADER_Y = COMMAND_Y + (COMMAND.length - 1) * TERMINAL_LINE + 32
const ROWS_Y = HEADER_Y + 32
const ROW_STEP = 22
const PROMPT_Y = ROWS_Y + (CHECKOUTS_BY_DAY.length - 1) * ROW_STEP + 36
const DAY_X = CLI_BODY.padding
const CHECKOUTS_RIGHT = DAY_X + 190
const rowY = (index: number) => ROWS_Y + index * ROW_STEP

const rowNote = (at: number, row: number, text: string) => ({
    at,
    x: CHECKOUTS_RIGHT + 100,
    y: rowY(row) + 12,
    rotate: -4,
    path: arrow(
        { x: CHECKOUTS_RIGHT + 92, y: rowY(row) + 6 },
        { x: CHECKOUTS_RIGHT + 50, y: rowY(row) + 8 },
        { x: CHECKOUTS_RIGHT + 12, y: rowY(row) - 2 }
    ),
    text,
})
const CLI_NOTES = [rowNote(DONE_AT + 600, 1, 'broke here'), rowNote(DONE_AT + 1800, 4, 'fixed it!')]

const CLI_BOUNDARIES = [...TYPE_TIMES, RUN_AT, ...ROW_TIMES, DONE_AT, ...CLI_NOTES.map(({ at }) => at)]

const Cursor = ({ x, y }: { x: number; y: number }) => (
    <rect x={x} y={y - 12} width={8} height={15} className="fill-[#EDEDED]" />
)

/** The terminal session: a HogQL query typed at the prompt, its rows printed one at a time, then notes on the rows. */
export function ProductAnalyticsCLIDemo(): JSX.Element {
    const ref = useRef<SVGGElement>(null)
    const elapsed = useEventClock(ref, {
        loopMs: CLI_END_MS,
        boundaries: CLI_BOUNDARIES,
        restingMs: CLI_END_MS,
        loop: false,
        active: useContext(DemoActive),
        rest: useContext(DemoResting),
    })

    const typedChars = TYPE_TIMES.filter((at) => at <= elapsed).length
    const lines = COMMAND.reduce<string[]>((typed, line) => {
        const used = typed.join('').length
        return used < typedChars || typed.length === 0 ? [...typed, line.slice(0, typedChars - used)] : typed
    }, [])
    const shownRows = ROW_TIMES.filter((at) => at <= elapsed).length

    return (
        <g ref={ref}>
            {lines.map((line, index) => {
                const y = COMMAND_Y + index * TERMINAL_LINE
                return (
                    <g key={index}>
                        {index === 0 ? (
                            <Prompt y={y} />
                        ) : (
                            <text x={CLI_BODY.padding} y={y} fontSize={13} className={TERMINAL_MUTED}>
                                &gt;
                            </text>
                        )}
                        <text
                            x={CLI_BODY.padding + 16}
                            y={y}
                            fontSize={13}
                            style={{ whiteSpace: 'pre' }}
                            className={TERMINAL_TEXT}
                        >
                            {line}
                        </text>
                        {index === lines.length - 1 && elapsed < RUN_AT && (
                            <Cursor x={CLI_BODY.padding + 16 + line.length * CHAR_WIDTH + 2} y={y} />
                        )}
                    </g>
                )
            })}

            {elapsed >= RUN_AT && elapsed < ROWS_AT && (
                <text x={DAY_X} y={HEADER_Y} fontSize={13} className={TERMINAL_MUTED}>
                    Running query…
                </text>
            )}

            {shownRows > 0 && (
                <>
                    <text x={DAY_X} y={HEADER_Y} fontSize={13} className={TERMINAL_MUTED}>
                        day
                    </text>
                    <text x={CHECKOUTS_RIGHT} y={HEADER_Y} fontSize={13} textAnchor="end" className={TERMINAL_MUTED}>
                        checkouts
                    </text>
                    <line
                        x1={DAY_X}
                        x2={CHECKOUTS_RIGHT}
                        y1={HEADER_Y + 10}
                        y2={HEADER_Y + 10}
                        className={TERMINAL_RULE}
                        vectorEffect="non-scaling-stroke"
                    />
                </>
            )}
            {CHECKOUTS_BY_DAY.slice(0, shownRows).map(({ day, checkouts }, index) => (
                <g key={day}>
                    <text x={DAY_X} y={rowY(index)} fontSize={13} className={TERMINAL_TEXT}>
                        {day}
                    </text>
                    <text x={CHECKOUTS_RIGHT} y={rowY(index)} fontSize={13} textAnchor="end" className={TERMINAL_TEXT}>
                        {checkouts}
                    </text>
                </g>
            ))}

            {elapsed >= DONE_AT && (
                <>
                    <Prompt y={PROMPT_Y} />
                    <Cursor x={CLI_BODY.padding + 16} y={PROMPT_Y} />
                </>
            )}

            {CLI_NOTES.filter(({ at }) => elapsed >= at).map(({ at, text, ...note }) => (
                <Note key={at} {...note}>
                    {text}
                </Note>
            ))}
        </g>
    )
}

// An engineer asks Claude how their new search feature is landing. Claude runs a trends query with the PostHog
// connector, shows the result as an MCP app, and answers.
const PLANS = [
    { label: 'Team', share: 1, value: '1,120' },
    { label: 'Free', share: 640 / 1120, value: '640' },
    { label: 'Enterprise', share: 380 / 1120, value: '380' },
]
const PREAMBLE = ["I'll check your PostHog data for the new search."]
const ANSWER = ['2,140 people used search this week. Most of them are on the Team plan.']
const ANSWER_BOLD_WORDS = 2
const USING_POSTHOG = 'Using PostHog: Execute PostHog command'
const USED_POSTHOG = 'Used PostHog'
const WORD_MS = 60
const TOOL_AT = 700
const TOOL_DONE_AT = 2100
const APP_AT = 2200
const ANSWER_AT = 2900
const MCP_NOTE_AT = ANSWER_AT + ANSWER.join(' ').split(' ').length * WORD_MS + 500
const MCP_END_MS = MCP_NOTE_AT + 1200
const wordTimes = (lines: string[], at: number) =>
    lines
        .join(' ')
        .split(' ')
        .map((_, index) => at + index * WORD_MS)
const MCP_BOUNDARIES = [
    ...wordTimes(PREAMBLE, 0),
    TOOL_AT,
    TOOL_DONE_AT,
    APP_AT,
    ...wordTimes(ANSWER, ANSWER_AT),
    MCP_NOTE_AT,
    MCP_END_MS,
]

const TOOL_Y = 30
const APP_Y = 64
const APP_BARS_Y = APP_Y + 36
const APP_BOTTOM = APP_BARS_Y + barListHeight(PLANS.length) + 34
const ANSWER_Y = APP_BOTTOM + 26
const ANSWER_LINE = 24
const CLAUDE_SERIF = "Georgia, 'Times New Roman', serif"
// The tool row's font is not monospaced, so the chevron's place comes from an average character width.
const TOOL_CHAR_WIDTH = 6.4

/** The words of `lines` that Claude has streamed by `elapsed`, as lines of words. */
function streamed(lines: string[], at: number, elapsed: number): string[][] {
    let shown = elapsed < at ? 0 : Math.floor((elapsed - at) / WORD_MS) + 1
    return lines
        .map((line) => {
            const words = line.split(' ')
            const visible = words.slice(0, Math.max(0, shown))
            shown -= words.length
            return visible
        })
        .filter((words) => words.length)
}

/** Claude's reply: a PostHog tool call, the result as an MCP app, the answer, and a note on the chart. */
export function ProductAnalyticsMCPReply(): JSX.Element {
    const current = useCurrentProduct()
    const colorClass = `text-${current?.color}`
    const ref = useRef<SVGGElement>(null)
    const elapsed = useEventClock(ref, {
        loopMs: MCP_END_MS,
        boundaries: MCP_BOUNDARIES,
        restingMs: MCP_END_MS,
        loop: false,
        active: useContext(DemoActive),
        rest: useContext(DemoResting),
    })
    const toolDone = elapsed >= TOOL_DONE_AT
    const toolLabel = toolDone ? USED_POSTHOG : USING_POSTHOG
    const toolX = toolDone ? 0 : 24
    let answerWord = 0

    return (
        <g ref={ref}>
            {streamed(PREAMBLE, 0, elapsed).map((words, index) => (
                <text key={index} y={14} fontSize={14} fontFamily={CLAUDE_SERIF} className={CLAUDE_TEXT}>
                    {words.join(' ')}
                </text>
            ))}

            {elapsed >= TOOL_AT && (
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    {!toolDone && (
                        <>
                            <rect y={TOOL_Y} width={16} height={16} rx={2} className="fill-[#141413] dark:fill-white" />
                            <image
                                href="/brand/posthog-logomark.svg"
                                x={2}
                                y={TOOL_Y + 2}
                                width={12}
                                height={12}
                                className="brightness-0 invert dark:invert-0"
                            />
                        </>
                    )}
                    <text x={toolX} y={TOOL_Y + 12} fontSize={12} className={`${CLAUDE_TEXT} opacity-60`}>
                        {toolLabel}
                    </text>
                    <path
                        d={`M${toolX + toolLabel.length * TOOL_CHAR_WIDTH + 6} ${TOOL_Y + 4.5} l3 3.5 l-3 3.5`}
                        fill="none"
                        strokeWidth={1.25}
                        className="stroke-[#141413] opacity-60 dark:stroke-[#F5F4ED]"
                    />
                </motion.g>
            )}

            {elapsed >= APP_AT && (
                <motion.g initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
                    <rect
                        y={APP_Y}
                        width={MCP_BODY.width}
                        height={APP_BOTTOM - APP_Y}
                        rx={12}
                        className={CLAUDE_CARD}
                        vectorEffect="non-scaling-stroke"
                    />
                    <text x={12} y={APP_Y + 22} fontSize={12} className={CLAUDE_TEXT}>
                        <tspan fontWeight={600}>New search users by plan</tspan>
                        <tspan className="opacity-60"> · This week</tspan>
                    </text>
                    <BarList x={12} y={APP_BARS_Y} width={MCP_BODY.width - 24} rows={PLANS} colorClass={colorClass} />
                    <line
                        x2={MCP_BODY.width}
                        y1={APP_BOTTOM - 26}
                        y2={APP_BOTTOM - 26}
                        className={CLAUDE_STROKE}
                        vectorEffect="non-scaling-stroke"
                    />
                    <text
                        x={MCP_BODY.width - 12}
                        y={APP_BOTTOM - 9}
                        fontSize={11}
                        textAnchor="end"
                        textDecoration="underline"
                        className={`${CLAUDE_TEXT} opacity-80`}
                    >
                        View in PostHog
                    </text>
                </motion.g>
            )}

            {streamed(ANSWER, ANSWER_AT, elapsed).map((words, index) => (
                <text
                    key={index}
                    y={ANSWER_Y + index * ANSWER_LINE}
                    fontSize={14}
                    fontFamily={CLAUDE_SERIF}
                    className={CLAUDE_TEXT}
                >
                    {words.map((word) => (
                        <tspan key={answerWord} fontWeight={answerWord++ < ANSWER_BOLD_WORDS ? 700 : 400}>
                            {word}{' '}
                        </tspan>
                    ))}
                </text>
            ))}

            {elapsed >= MCP_NOTE_AT && (
                <Note
                    x={-132}
                    y={APP_BARS_Y - 8}
                    rotate={-6}
                    path={arrow(
                        { x: -70, y: APP_BARS_Y + 2 },
                        { x: -30, y: APP_BARS_Y + 22 },
                        { x: 4, y: APP_BARS_Y + 12 }
                    )}
                >
                    Team loves it
                </Note>
            )}
        </g>
    )
}
