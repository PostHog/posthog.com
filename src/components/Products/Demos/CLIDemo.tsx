import React from 'react'
import { useCurrentProduct } from 'components/Products/ProductRedesign/context'
import { Scene, SCENE } from './Skeleton'

const TITLE_HEIGHT = 36
export const TERMINAL_TEXT = 'fill-[#EDEDED] font-code'
export const TERMINAL_MUTED = 'fill-[#8a8a8a] font-code'
export const TERMINAL_RULE = 'stroke-[#3b3b3b]'

/** The space a product's `cliDemo` (the terminal session) draws in, in scene units. */
export const CLI_BODY = { width: SCENE.width, height: SCENE.height - TITLE_HEIGHT, padding: 20 }

/** A line of terminal output that isn't spelled out. */
export const Output = ({ x, y, width }: { x: number; y: number; width: number }): JSX.Element => (
    <rect x={x} y={y} width={width} height={10} rx={3} className="fill-white/20" />
)

/** A shell prompt, followed by `children` as the command. */
export const Prompt = ({ y, children }: { y: number; children?: React.ReactNode }): JSX.Element => (
    <>
        <text x={CLI_BODY.padding} y={y} fontSize={13} className="fill-[#5FD787] font-code">
            $
        </text>
        <g transform={`translate(${CLI_BODY.padding + 16} 0)`}>{children}</g>
    </>
)

export default function CLIDemo(): JSX.Element {
    const current = useCurrentProduct()

    return (
        <Scene>
            <rect width={SCENE.width} height={SCENE.height} className="fill-[#0E0E0E]" />
            {['fill-[#FF5F57]', 'fill-[#FEBC2E]', 'fill-[#28C840]'].map((color, index) => (
                <circle key={color} cx={20 + index * 20} cy={TITLE_HEIGHT / 2} r={6} className={color} />
            ))}
            <text
                x={SCENE.width / 2}
                y={TITLE_HEIGHT / 2 + 4}
                fontSize={12}
                textAnchor="middle"
                className={TERMINAL_MUTED}
            >
                hog — ~/acme
            </text>
            <line
                x2={SCENE.width}
                y1={TITLE_HEIGHT}
                y2={TITLE_HEIGHT}
                className="stroke-[#2b2b2b]"
                vectorEffect="non-scaling-stroke"
            />
            <g transform={`translate(0 ${TITLE_HEIGHT})`}>{current?.cliDemo}</g>
        </Scene>
    )
}
