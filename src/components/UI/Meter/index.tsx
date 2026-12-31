import React from 'react'
import { Meter as BaseMeter } from '@base-ui/react/meter'
import { barIndicator, barRoot, barTrack, barValue, controlLabel } from '../styles'
import { colorFill } from '../colors'
import type { ColorOrStatus } from '../colors'
import { mergeClassName, withClassName } from '../utils'

const ColorContext = React.createContext<ColorOrStatus>('gray')

const Root = React.forwardRef<HTMLDivElement, Omit<BaseMeter.Root.Props, 'ref' | 'color'> & { color?: ColorOrStatus }>(
    function MeterRoot({ color = 'gray', className, ...props }, ref) {
        return (
            <ColorContext.Provider value={color}>
                <BaseMeter.Root ref={ref} className={mergeClassName(barRoot, className)} {...props} />
            </ColorContext.Provider>
        )
    }
)

const Label = withClassName(BaseMeter.Label, controlLabel)

const Value = withClassName(BaseMeter.Value, barValue)

const Track = withClassName(BaseMeter.Track, barTrack)

const Indicator = React.forwardRef<HTMLDivElement, Omit<BaseMeter.Indicator.Props, 'ref'>>(function MeterIndicator(
    { className, ...props },
    ref
) {
    const color = React.useContext(ColorContext)
    const fill = colorFill[color]
    return <BaseMeter.Indicator ref={ref} className={mergeClassName(`${barIndicator} ${fill}`, className)} {...props} />
})

export type MeterProps = Omit<React.ComponentPropsWithoutRef<typeof Root>, 'children'> & {
    label?: React.ReactNode
    showValue?: boolean
    formatValue?: BaseMeter.Value.Props['children']
    indicatorClassName?: string
}

const LabeledMeter = React.forwardRef<HTMLDivElement, MeterProps>(function Meter(
    { label, showValue = Boolean(label), formatValue, indicatorClassName, ...props },
    ref
) {
    return (
        <Root ref={ref} {...props}>
            {label && <Label>{label}</Label>}
            {showValue && <Value>{formatValue}</Value>}
            <Track>
                <Indicator className={indicatorClassName} />
            </Track>
        </Root>
    )
})

export const Meter = Object.assign(LabeledMeter, { Root, Label, Value, Track, Indicator })
