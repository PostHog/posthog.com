import React, { useContext, useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ticks, useEventClock } from 'components/Home/DataStory/timeline'
import { useCurrentProduct } from 'components/Products/ProductRedesign/context'
import { IconClaudeCode } from 'components/OSIcons'
import { CLAUDE_CLAY } from 'components/Home/DataStory/Query/appIcons'
import { DemoActive, DemoResting } from './active'
import { Scene, SCENE } from './Skeleton'

const TITLE_HEIGHT = 48
const COLUMN_WIDTH = 520
const COLUMN_X = (SCENE.width - COLUMN_WIDTH) / 2
const COMPOSER_HEIGHT = 44
const COMPOSER_Y = SCENE.height - 20 - COMPOSER_HEIGHT
const BUBBLE_HEIGHT = 32
const COMPOSER_MIDDLE = COMPOSER_Y + COMPOSER_HEIGHT / 2
const COMPOSER_TEXT_X = COLUMN_X + 36

export const CLAUDE_TEXT = 'fill-[#141413] dark:fill-[#F5F4ED]'
export const CLAUDE_BUBBLE = 'fill-[#F0EEE6] dark:fill-[#1F1E1D]'
export const CLAUDE_STROKE = 'stroke-[#E5E2D9] dark:stroke-[#3A3935]'
/** A card in the chat, such as a tool call or an MCP app. */
export const CLAUDE_CARD = `fill-white dark:fill-[#30302E] ${CLAUDE_STROKE}`
const CLAUDE_SPARK = '[&_path]:!fill-[#D97757]'

/** The space under the prompt that a product's `mcpDemo` reply draws in, in scene units. */
export const MCP_BODY = { width: COLUMN_WIDTH, height: COMPOSER_Y - TITLE_HEIGHT - BUBBLE_HEIGHT - 24 }

// The same steps as asking Claude with the PostHog connector: type in the message box, send, and Claude replies
const TYPE_AT = 500
const CHARS_PER_TICK = 3
const REPLY_AFTER_MS = 700
// Used until the browser measures the text: the font is not monospaced, so this is only an average character width.
const CHAR_WIDTH = 6.6

export default function MCPDemo(): JSX.Element {
    const current = useCurrentProduct()
    const prompt = current?.mcpDemo?.prompt ?? ''
    const sendAt = TYPE_AT + Math.ceil(prompt.length / CHARS_PER_TICK) * 100 + 400
    const endMs = sendAt + REPLY_AFTER_MS + 100
    const boundaries = useMemo(() => ticks(0, endMs, 100), [endMs])
    const ref = useRef<SVGGElement>(null)
    const elapsed = useEventClock(ref, {
        loopMs: endMs,
        boundaries,
        restingMs: endMs,
        loop: false,
        active: useContext(DemoActive),
        rest: useContext(DemoResting),
    })
    const typed = prompt.slice(0, Math.max(0, Math.floor((elapsed - TYPE_AT) / 100) * CHARS_PER_TICK))
    const sent = elapsed >= sendAt
    const typedRef = useRef<SVGTextElement>(null)
    const bubbleTextRef = useRef<SVGTextElement>(null)
    const [typedWidth, setTypedWidth] = useState(0)
    const [promptWidth, setPromptWidth] = useState(prompt.length * CHAR_WIDTH)
    useEffect(() => {
        setTypedWidth(typedRef.current?.getComputedTextLength() ?? 0)
    }, [typed])
    useEffect(() => {
        if (bubbleTextRef.current) setPromptWidth(bubbleTextRef.current.getComputedTextLength())
    }, [sent, prompt])
    const bubbleWidth = promptWidth + 28

    return (
        <Scene>
            <g ref={ref}>
                <rect width={SCENE.width} height={SCENE.height} className="fill-[#FAF9F5] dark:fill-[#262624]" />
                <IconClaudeCode
                    x={SCENE.width / 2 - 10}
                    y={TITLE_HEIGHT / 2 - 10}
                    width={20}
                    height={20}
                    className={CLAUDE_SPARK}
                />

                {sent && (
                    <g transform={`translate(${COLUMN_X} ${TITLE_HEIGHT})`}>
                        <motion.g
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.25 }}
                        >
                            <rect
                                x={COLUMN_WIDTH - bubbleWidth}
                                y={12}
                                width={bubbleWidth}
                                height={BUBBLE_HEIGHT}
                                rx={12}
                                className={CLAUDE_BUBBLE}
                            />
                            <text
                                ref={bubbleTextRef}
                                x={COLUMN_WIDTH - 14}
                                y={32}
                                fontSize={13}
                                textAnchor="end"
                                className={CLAUDE_TEXT}
                            >
                                {prompt}
                            </text>
                        </motion.g>
                        {elapsed >= sendAt + REPLY_AFTER_MS && (
                            <g transform={`translate(0 ${12 + BUBBLE_HEIGHT + 24})`}>{current?.mcpDemo?.reply}</g>
                        )}
                    </g>
                )}

                <rect
                    x={COLUMN_X}
                    y={COMPOSER_Y}
                    width={COLUMN_WIDTH}
                    height={COMPOSER_HEIGHT}
                    rx={14}
                    className={CLAUDE_CARD}
                    vectorEffect="non-scaling-stroke"
                />
                {typed && !sent ? (
                    <>
                        <text
                            ref={typedRef}
                            x={COMPOSER_TEXT_X}
                            y={COMPOSER_MIDDLE + 4.5}
                            fontSize={13}
                            className={CLAUDE_TEXT}
                        >
                            {typed}
                        </text>
                        <rect
                            x={COMPOSER_TEXT_X + 1 + typedWidth}
                            y={COMPOSER_MIDDLE - 8}
                            width={1.5}
                            height={16}
                            className="fill-[#141413] dark:fill-[#F5F4ED]"
                        />
                    </>
                ) : (
                    <text
                        x={COMPOSER_TEXT_X}
                        y={COMPOSER_MIDDLE + 4.5}
                        fontSize={13}
                        className={`${CLAUDE_TEXT} opacity-50`}
                    >
                        {sent ? 'Reply' : 'How can I help you today?'}
                    </text>
                )}
                <path
                    d={`M${COLUMN_X + 14} ${COMPOSER_MIDDLE} h12 M${COLUMN_X + 20} ${COMPOSER_MIDDLE - 6} v12`}
                    strokeWidth={1.5}
                    strokeLinecap="round"
                    className="stroke-[#141413] opacity-70 dark:stroke-[#F5F4ED]"
                />
                <rect
                    x={COLUMN_X + COLUMN_WIDTH - 36}
                    y={COMPOSER_MIDDLE - 14}
                    width={28}
                    height={28}
                    rx={8}
                    fill={CLAUDE_CLAY}
                    opacity={typed && !sent ? 1 : 0.45}
                />
                <text
                    x={COLUMN_X + COLUMN_WIDTH - 22}
                    y={COMPOSER_MIDDLE + 5}
                    fontSize={14}
                    fontWeight={700}
                    textAnchor="middle"
                    className="fill-white"
                >
                    ↑
                </text>
            </g>
        </Scene>
    )
}
