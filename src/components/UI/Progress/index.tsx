import React from 'react'
import { Progress as BaseProgress } from '@base-ui/react/progress'
import { cn } from '../../../utils'
import { barIndicator, barRoot, barTrack, barValue, controlLabel } from '../styles'
import { colorFill, colorShimmer } from '../colors'
import type { ColorOrStatus } from '../colors'
import { mergeClassName, withClassName } from '../utils'

const ColorContext = React.createContext<ColorOrStatus>('gray')

const Root = React.forwardRef<
    HTMLDivElement,
    Omit<BaseProgress.Root.Props, 'ref' | 'color'> & { color?: ColorOrStatus }
>(function ProgressRoot({ color = 'gray', className, ...props }, ref) {
    return (
        <ColorContext.Provider value={color}>
            <BaseProgress.Root ref={ref} className={mergeClassName(barRoot, className)} {...props} />
        </ColorContext.Provider>
    )
})

const Label = withClassName(BaseProgress.Label, controlLabel)

const Value = withClassName(BaseProgress.Value, barValue)

const Track = withClassName(BaseProgress.Track, barTrack)

const Indicator = React.forwardRef<HTMLDivElement, Omit<BaseProgress.Indicator.Props, 'ref'>>(
    function ProgressIndicator({ className, ...props }, ref) {
        const color = React.useContext(ColorContext)
        const fill = colorFill[color]
        return (
            <BaseProgress.Indicator
                ref={ref}
                className={mergeClassName(
                    cn(
                        barIndicator,
                        fill,
                        colorShimmer[color],
                        'data-[indeterminate]:w-full data-[indeterminate]:animate-[shimmer_1.5s_linear_infinite] data-[indeterminate]:bg-transparent data-[indeterminate]:bg-gradient-to-r data-[indeterminate]:bg-[length:200%_100%] motion-reduce:data-[indeterminate]:animate-none forced-colors:data-[indeterminate]:bg-[color:Highlight] forced-colors:data-[indeterminate]:bg-none'
                    ),
                    className
                )}
                {...props}
            />
        )
    }
)

export type ProgressProps = Omit<React.ComponentPropsWithoutRef<typeof Root>, 'children' | 'value'> & {
    value?: number | null
    label?: React.ReactNode
    showValue?: boolean
    formatValue?: BaseProgress.Value.Props['children']
    indicatorClassName?: string
}

const LabeledProgress = React.forwardRef<HTMLDivElement, ProgressProps>(function Progress(
    { label, showValue = Boolean(label), formatValue, value = null, indicatorClassName, ...props },
    ref
) {
    return (
        <Root ref={ref} value={value} {...props}>
            {label && <Label>{label}</Label>}
            {showValue && <Value>{formatValue}</Value>}
            <Track>
                <Indicator className={indicatorClassName} />
            </Track>
        </Root>
    )
})

export const Progress = Object.assign(LabeledProgress, { Root, Label, Value, Track, Indicator })
