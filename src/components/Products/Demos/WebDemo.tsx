import React from 'react'
import { Logo } from '@posthog/brand/logo'
import { useCurrentProduct } from 'components/Products/ProductRedesign/context'
import { Background, Block, Rule, Scene, SCENE } from './Skeleton'

const SIDEBAR_WIDTH = 176

/** The space a product's `webDemo` draws in, in scene units. */
export const WEB_BODY = { width: SCENE.width - SIDEBAR_WIDTH, height: SCENE.height, padding: 20 }

const LIST_LENGTH = 10
const CURRENT_POSITION = 4
const BAR_WIDTHS = [64, 80, 48, 96, 56, 80, 40]

export default function WebDemo(): JSX.Element {
    const current = useCurrentProduct()
    const CurrentIcon = current?.Icon

    return (
        <Scene>
            <Background width={SCENE.width} height={SCENE.height} />
            <g data-scheme="tertiary">
                <Background x={0} y={0} width={SIDEBAR_WIDTH} height={SCENE.height} />
                <Logo x={20} y={18} width={103} height={18} />
                {Array.from({ length: LIST_LENGTH }, (_, index) => {
                    const y = 52 + index * 26
                    return index === CURRENT_POSITION && CurrentIcon ? (
                        <g key={index}>
                            <Block x={12} y={y} width={152} height={24} />
                            <CurrentIcon x={20} y={y + 5} width={14} height={14} className={`text-${current.color}`} />
                            <text x={42} y={y + 16} fontSize={12} fontWeight={600} className="fill-primary">
                                {current.name}
                            </text>
                        </g>
                    ) : (
                        <g key={index}>
                            <Block x={20} y={y + 6} width={12} height={12} />
                            <Block x={40} y={y + 8} width={BAR_WIDTHS[index % BAR_WIDTHS.length]} height={8} />
                        </g>
                    )
                })}
            </g>
            {/* Outside the sidebar's scheme, so it uses the same border as the cards. */}
            <Rule x1={SIDEBAR_WIDTH} x2={SIDEBAR_WIDTH} y2={SCENE.height} />
            <g transform={`translate(${SIDEBAR_WIDTH} 0)`}>{current?.webDemo}</g>
        </Scene>
    )
}
