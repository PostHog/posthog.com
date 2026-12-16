import React from 'react'
import { useCurrentProduct } from 'components/Products/ProductRedesign/context'
import { Block, Card, Scene, SCENE } from './Skeleton'

const RAIL_WIDTH = 56
const MAIN_X = RAIL_WIDTH + 168
const HEADER_HEIGHT = 48
const COMPOSER_HEIGHT = 72
export const PANE_TEXT = 'fill-[#1D1C1D] dark:fill-[#D1D2D3]'
const PANE_RULE = 'stroke-[#DDDDDD] dark:stroke-[#35373B]'

/** The space a product's `slackDemo` (the channel's messages) draws in, in scene units. */
export const SLACK_BODY = {
    width: SCENE.width - MAIN_X,
    height: SCENE.height - HEADER_HEIGHT - COMPOSER_HEIGHT,
    padding: 20,
}

export const Mention = ({
    x,
    y,
    width,
    children,
}: {
    x: number
    y: number
    width: number
    children: string
}): JSX.Element => (
    <>
        <rect x={x - 2} y={y - 12} width={width} height={16} rx={3} className="fill-[#1D9BD1]/10" />
        <text x={x} y={y} fontSize={12} className="fill-[#1264A3] dark:fill-[#1D9BD1]">
            {children}
        </text>
    </>
)

const CHANNEL_WIDTHS = [64, 80, 48, 72, 56, 88]
const CURRENT_POSITION = 1

export default function SlackDemo(): JSX.Element {
    const current = useCurrentProduct()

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

            <rect
                x={MAIN_X}
                width={SCENE.width - MAIN_X}
                height={SCENE.height}
                className="fill-white dark:fill-[#1A1D21]"
            />
            <text x={MAIN_X + 20} y={30} fontSize={14} fontWeight={700} className={PANE_TEXT}>
                # general
            </text>
            <Block x={SCENE.width - 84} y={17} width={64} height={14} />
            <line
                x1={MAIN_X}
                x2={SCENE.width}
                y1={HEADER_HEIGHT}
                y2={HEADER_HEIGHT}
                className={PANE_RULE}
                vectorEffect="non-scaling-stroke"
            />

            <g transform={`translate(${MAIN_X} ${HEADER_HEIGHT})`}>{current?.slackDemo}</g>

            <Card x={MAIN_X + 20} y={SCENE.height - 60} width={SCENE.width - MAIN_X - 40} height={44} rx={8} />
            <Block x={MAIN_X + 32} y={SCENE.height - 43} width={160} height={10} />
        </Scene>
    )
}
