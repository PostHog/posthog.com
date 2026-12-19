import React, { useContext, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ticks, useEventClock } from 'components/Home/DataStory/timeline'
import { DemoActive } from './active'
import { useCurrentProduct } from 'components/Products/ProductRedesign/context'
import { arrow, Note } from './Annotations'
import { Block, Scene, SCENE } from './Skeleton'

const RAIL_WIDTH = 56
const MAIN_X = RAIL_WIDTH + 168
const HEADER_HEIGHT = 48
const THREAD_X = 480
const COMPOSER_HEIGHT = 32
const COMPOSER_Y = SCENE.height - 16 - COMPOSER_HEIGHT
export const PANE_TEXT = 'fill-[#1D1C1D] dark:fill-[#D1D2D3]'
export const PANE_MUTED = 'fill-[#616061] dark:fill-[#ABABAD]'
export const PANE_RULE = 'stroke-[#DDDDDD] dark:stroke-[#35373B]'
const PANE_FILL = 'fill-white dark:fill-[#1A1D21]'
const LINK = 'fill-[#1264A3] dark:fill-[#1D9BD1]'

/** The space a product's Slack `reply` draws in, inside the thread, in scene units. */
export const SLACK_REPLY = { width: SCENE.width - THREAD_X - 76 }

// The same steps as PostHog AI in Slack: mention @PostHog, it reacts with eyes and replies in a thread
const END_MS = 9000
const TYPE_AT = 500
const CHARS_PER_TICK = 3
const SEND_AT = 2300
const REACT_AT = 2900
const THREAD_AT = 3500
const REPLY_AT = 4700
const NOTE_AT = 7600
const BOUNDARIES = ticks(0, END_MS, 100)
const MENTION = '@PostHog'

const CHANNEL_WIDTHS = [64, 80, 48, 72, 56, 88]
const CURRENT_POSITION = 1

const rule = { vectorEffect: 'non-scaling-stroke', className: PANE_RULE } as const

/** Splits `text` into lines of up to `lineChars` characters, at spaces. */
const wrap = (text: string, lineChars: number): string[] =>
    text.split(' ').reduce<string[]>((lines, word) => {
        const last = lines[lines.length - 1]
        return last !== undefined && `${last} ${word}`.length <= lineChars
            ? [...lines.slice(0, -1), `${last} ${word}`]
            : [...lines, word]
    }, [])

export const Mention = ({ x, y }: { x: number; y: number }): JSX.Element => (
    <>
        <rect x={x - 2} y={y - 12} width={62} height={16} rx={3} className="fill-[#1D9BD1]/10" />
        <text x={x} y={y} fontSize={12} className={LINK}>
            {MENTION}
        </text>
    </>
)

/** A message from a person: their avatar and name as blocks, and the text, with the mention first. */
const PersonMessage = ({ x, y, lines }: { x: number; y: number; lines: string[] }): JSX.Element => (
    <>
        <Block x={x} y={y} width={32} height={32} rx={6} />
        <Block x={x + 44} y={y + 2} width={72} height={9} />
        {lines.map((line, index) => {
            const lineY = y + 30 + index * 16
            const mention = index === 0 && line.startsWith(MENTION)
            return (
                <g key={index}>
                    {mention && <Mention x={x + 44} y={lineY} />}
                    <text x={mention ? x + 108 : x + 44} y={lineY} fontSize={12} className={PANE_TEXT}>
                        {mention ? line.slice(MENTION.length + 1) : line}
                    </text>
                </g>
            )
        })}
    </>
)

const BotAvatar = ({ x, y }: { x: number; y: number }): JSX.Element => {
    const current = useCurrentProduct()
    const CurrentIcon = current?.Icon
    return (
        <>
            <Block x={x} y={y} width={32} height={32} rx={6} />
            {CurrentIcon && (
                <CurrentIcon x={x + 6} y={y + 6} width={20} height={20} className={`text-${current.color}`} />
            )}
        </>
    )
}

export default function SlackDemo(): JSX.Element {
    const current = useCurrentProduct()
    const ref = useRef<SVGGElement>(null)
    const elapsed = useEventClock(ref, {
        loopMs: END_MS,
        boundaries: BOUNDARIES,
        restingMs: END_MS,
        loop: false,
        active: useContext(DemoActive),
    })
    const message = `${MENTION} ${current?.slackDemo?.prompt ?? ''}`
    const typed = message.slice(0, Math.max(0, Math.floor((elapsed - TYPE_AT) / 100) * CHARS_PER_TICK))
    const sent = elapsed >= SEND_AT
    const threadOpen = elapsed >= THREAD_AT
    const lines = wrap(message, threadOpen ? 26 : 60)
    const threadLines = wrap(message, 26)
    const channelBottom = threadOpen
        ? 64 + lines.length * 16
        : elapsed >= REACT_AT
        ? 44 + lines.length * 16
        : sent
        ? Math.max(32, 18 + lines.length * 16)
        : -18
    const channelRight = threadOpen ? THREAD_X : SCENE.width

    return (
        <Scene>
            <rect width={SCENE.width} height={SCENE.height} className="fill-[#3F0E40]" />
            {[0, 1, 2].map((index) => (
                <rect
                    key={index}
                    x={12}
                    y={16 + index * 44}
                    width={32}
                    height={32}
                    rx={8}
                    className={index === 0 ? 'fill-white' : 'fill-white/20'}
                />
            ))}
            <rect x={RAIL_WIDTH + 16} y={20} width={96} height={10} rx={4} className="fill-white/70" />
            <rect x={RAIL_WIDTH + 16} y={60} width={48} height={6} rx={3} className="fill-white/30" />
            {CHANNEL_WIDTHS.map((width, index) => {
                const y = 76 + index * 26
                return index === CURRENT_POSITION ? (
                    <g key={index}>
                        <rect x={RAIL_WIDTH + 8} y={y} width={152} height={24} rx={6} className="fill-[#1164A3]" />
                        <text x={RAIL_WIDTH + 16} y={y + 16} fontSize={12} fontWeight={600} className="fill-white">
                            # general
                        </text>
                    </g>
                ) : (
                    <g key={index}>
                        <text x={RAIL_WIDTH + 16} y={y + 16} fontSize={12} className="fill-white/70">
                            #
                        </text>
                        <rect x={RAIL_WIDTH + 30} y={y + 8} width={width} height={8} rx={4} className="fill-white/30" />
                    </g>
                )
            })}

            <rect x={MAIN_X} width={SCENE.width - MAIN_X} height={SCENE.height} className={PANE_FILL} />
            <text x={MAIN_X + 20} y={30} fontSize={14} fontWeight={700} className={PANE_TEXT}>
                # general
            </text>
            <Block x={SCENE.width - 84} y={17} width={64} height={14} />
            <line x1={MAIN_X} x2={SCENE.width} y1={HEADER_HEIGHT} y2={HEADER_HEIGHT} {...rule} />

            <g ref={ref}>
                <motion.g
                    initial={false}
                    animate={{ y: COMPOSER_Y - 16 - channelBottom }}
                    transition={{ type: 'spring', stiffness: 260, damping: 32 }}
                >
                    <Block x={MAIN_X + 20} y={-64} width={32} height={32} rx={6} />
                    <Block x={MAIN_X + 64} y={-62} width={88} height={9} />
                    <Block x={MAIN_X + 64} y={-42} width={180} height={8} />
                    <Block x={MAIN_X + 64} y={-26} width={120} height={8} />

                    <AnimatePresence>
                        {sent && (
                            <motion.g
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.25 }}
                            >
                                <PersonMessage x={MAIN_X + 20} y={0} lines={lines} />
                                {elapsed >= REACT_AT && (
                                    <motion.g initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                                        <rect
                                            x={MAIN_X + 64}
                                            y={24 + lines.length * 16}
                                            width={40}
                                            height={20}
                                            rx={10}
                                            className="fill-[#1D9BD1]/10 stroke-[#1D9BD1]"
                                            vectorEffect="non-scaling-stroke"
                                        />
                                        <text x={MAIN_X + 72} y={38 + lines.length * 16} fontSize={11} className={LINK}>
                                            👀 1
                                        </text>
                                    </motion.g>
                                )}
                                {threadOpen && (
                                    <motion.text
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        x={MAIN_X + 64}
                                        y={64 + lines.length * 16}
                                        fontSize={11}
                                        fontWeight={700}
                                        className={LINK}
                                    >
                                        1 reply
                                    </motion.text>
                                )}
                            </motion.g>
                        )}
                    </AnimatePresence>
                </motion.g>

                <motion.rect
                    x={MAIN_X + 20}
                    y={COMPOSER_Y}
                    height={COMPOSER_HEIGHT}
                    rx={8}
                    initial={false}
                    animate={{ width: channelRight - MAIN_X - 40 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 32 }}
                    fill="none"
                    {...rule}
                />
                {typed && !sent ? (
                    <text x={MAIN_X + 32} y={COMPOSER_Y + 20} fontSize={12} className={PANE_TEXT}>
                        <tspan className={LINK}>{typed.slice(0, MENTION.length)}</tspan>
                        {typed.slice(MENTION.length)}
                        <tspan fontWeight={300}>|</tspan>
                    </text>
                ) : (
                    <text x={MAIN_X + 32} y={COMPOSER_Y + 20} fontSize={12} className={PANE_MUTED}>
                        Message #general
                    </text>
                )}

                <AnimatePresence>
                    {threadOpen && (
                        <motion.g
                            initial={{ x: SCENE.width - THREAD_X }}
                            animate={{ x: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ type: 'spring', stiffness: 260, damping: 32 }}
                        >
                            <rect
                                x={THREAD_X}
                                width={SCENE.width - THREAD_X}
                                height={SCENE.height}
                                className={PANE_FILL}
                            />
                            <line x1={THREAD_X} x2={THREAD_X} y2={SCENE.height} {...rule} />
                            <text x={THREAD_X + 16} y={30} fontSize={14} fontWeight={700} className={PANE_TEXT}>
                                Thread
                                <tspan dx={8} fontSize={11} fontWeight={400} className={PANE_MUTED}>
                                    # general
                                </tspan>
                            </text>
                            <path
                                d={`M${SCENE.width - 30} 20 l10 10 m0 -10 l-10 10`}
                                strokeWidth={1.5}
                                className="stroke-[#616061] dark:stroke-[#ABABAD]"
                            />
                            <line x1={THREAD_X} x2={SCENE.width} y1={HEADER_HEIGHT} y2={HEADER_HEIGHT} {...rule} />

                            <PersonMessage x={THREAD_X + 16} y={HEADER_HEIGHT + 16} lines={threadLines} />
                            <text x={THREAD_X + 16} y={HEADER_HEIGHT + 82} fontSize={11} className={PANE_MUTED}>
                                1 reply
                            </text>
                            <line
                                x1={THREAD_X + 60}
                                x2={SCENE.width - 16}
                                y1={HEADER_HEIGHT + 78}
                                y2={HEADER_HEIGHT + 78}
                                {...rule}
                            />

                            <BotAvatar x={THREAD_X + 16} y={HEADER_HEIGHT + 96} />
                            <text
                                x={THREAD_X + 60}
                                y={HEADER_HEIGHT + 108}
                                fontSize={12}
                                fontWeight={700}
                                className={PANE_TEXT}
                            >
                                PostHog
                            </text>
                            <Block x={THREAD_X + 114} y={HEADER_HEIGHT + 98} width={26} height={12} rx={2} />
                            <text
                                x={THREAD_X + 127}
                                y={HEADER_HEIGHT + 107}
                                fontSize={7}
                                fontWeight={700}
                                textAnchor="middle"
                                className={PANE_MUTED}
                            >
                                APP
                            </text>
                            {elapsed < REPLY_AT ? (
                                <motion.text
                                    x={THREAD_X + 60}
                                    y={HEADER_HEIGHT + 126}
                                    fontSize={12}
                                    fontStyle="italic"
                                    className={PANE_MUTED}
                                >
                                    is thinking…
                                </motion.text>
                            ) : (
                                <g transform={`translate(${THREAD_X + 60} ${HEADER_HEIGHT + 114})`}>
                                    {current?.slackDemo?.reply}
                                </g>
                            )}

                            <rect
                                x={THREAD_X + 16}
                                y={COMPOSER_Y}
                                width={SCENE.width - THREAD_X - 32}
                                height={COMPOSER_HEIGHT}
                                rx={8}
                                fill="none"
                                {...rule}
                            />
                            <text x={THREAD_X + 28} y={COMPOSER_Y + 20} fontSize={12} className={PANE_MUTED}>
                                Reply to thread…
                            </text>
                        </motion.g>
                    )}
                </AnimatePresence>

                <AnimatePresence>
                    {elapsed >= NOTE_AT && (
                        <Note
                            key="thread"
                            x={MAIN_X + 100}
                            y={180}
                            rotate={-4}
                            path={arrow(
                                { x: MAIN_X + 190, y: 184 },
                                { x: MAIN_X + 194, y: HEADER_HEIGHT + 231 },
                                { x: THREAD_X + 86, y: HEADER_HEIGHT + 231 }
                            )}
                        >
                            found the culprit
                        </Note>
                    )}
                </AnimatePresence>
            </g>
        </Scene>
    )
}
