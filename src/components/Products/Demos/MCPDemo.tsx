import React from 'react'
import { useCurrentProduct } from 'components/Products/ProductRedesign/context'
import { IconClaudeCode } from 'components/OSIcons'
import { CLAUDE_CLAY } from 'components/Home/DataStory/Query/appIcons'
import { Scene, SCENE } from './Skeleton'

const TITLE_HEIGHT = 48
const COLUMN_WIDTH = 520
const COLUMN_X = (SCENE.width - COLUMN_WIDTH) / 2
const COMPOSER_HEIGHT = 72
const COMPOSER_Y = SCENE.height - 20 - COMPOSER_HEIGHT

export const CLAUDE_TEXT = 'fill-[#141413] dark:fill-[#F5F4ED]'
export const CLAUDE_BUBBLE = 'fill-[#F0EEE6] dark:fill-[#1F1E1D]'
export const CLAUDE_STROKE = 'stroke-[#E5E2D9] dark:stroke-[#3A3935]'
/** A card in the chat, such as a tool call or an MCP app. */
export const CLAUDE_CARD = `fill-white dark:fill-[#30302E] ${CLAUDE_STROKE}`

/** The chat column a product's `mcpDemo` draws in, in scene units. */
export const MCP_BODY = { width: COLUMN_WIDTH, height: COMPOSER_Y - TITLE_HEIGHT }

export default function MCPDemo(): JSX.Element {
    const current = useCurrentProduct()

    return (
        <Scene>
            <rect width={SCENE.width} height={SCENE.height} className="fill-[#FAF9F5] dark:fill-[#262624]" />
            <IconClaudeCode
                x={SCENE.width / 2 - 36}
                y={TITLE_HEIGHT / 2 - 9}
                width={18}
                height={18}
                className="[&_path]:!fill-[#D97757]"
            />
            <text
                x={SCENE.width / 2 - 12}
                y={TITLE_HEIGHT / 2 + 4}
                fontSize={12}
                fontWeight={600}
                className={`${CLAUDE_TEXT} opacity-60`}
            >
                Claude
            </text>

            <g transform={`translate(${COLUMN_X} ${TITLE_HEIGHT})`}>{current?.mcpDemo}</g>

            <rect
                x={COLUMN_X}
                y={COMPOSER_Y}
                width={COLUMN_WIDTH}
                height={COMPOSER_HEIGHT}
                rx={16}
                className={CLAUDE_CARD}
                vectorEffect="non-scaling-stroke"
            />
            <text x={COLUMN_X + 16} y={COMPOSER_Y + 26} fontSize={13} className={`${CLAUDE_TEXT} opacity-50`}>
                Reply to Claude…
            </text>
            <rect
                x={COLUMN_X + 12}
                y={COMPOSER_Y + 40}
                width={64}
                height={20}
                rx={5}
                fill="none"
                className={CLAUDE_STROKE}
                vectorEffect="non-scaling-stroke"
            />
            <text x={COLUMN_X + 22} y={COMPOSER_Y + 54} fontSize={11} className={CLAUDE_TEXT}>
                PostHog
            </text>
            <rect
                x={COLUMN_X + COLUMN_WIDTH - 40}
                y={COMPOSER_Y + 36}
                width={28}
                height={28}
                rx={8}
                fill={CLAUDE_CLAY}
                opacity={0.45}
            />
            <text
                x={COLUMN_X + COLUMN_WIDTH - 26}
                y={COMPOSER_Y + 55}
                fontSize={14}
                fontWeight={700}
                textAnchor="middle"
                className="fill-white"
            >
                ↑
            </text>
        </Scene>
    )
}
