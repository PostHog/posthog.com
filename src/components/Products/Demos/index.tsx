import React from 'react'
import { useCurrentProduct } from 'components/Products/ProductRedesign/context'
import { SectionHeading } from 'components/Products/ReaderViewProduct/helpers'
import { RoughAnnotation } from 'components/UI/RoughAnnotation'
import DemoStack from './DemoStack'

const short = new Intl.NumberFormat('en-US', { notation: 'compact' })

export default function Demos(): JSX.Element | null {
    const { freeLimit, unit } = useCurrentProduct() ?? {}
    if (!freeLimit || !unit) return null
    return (
        <div>
            <SectionHeading
                className="[&>p]:max-w-none"
                lede={`In the web app, in Slack, from your terminal, or through your AI agent. Free for your first ${short.format(
                    freeLimit
                )} ${unit}s every month.`}
            >
                PostHog,{' '}
                {/* The underline's SVG is a sibling of its text, so it takes this span's red through `gray` (`text-current`). */}
                <span className="text-red">
                    <RoughAnnotation type="underline" strokeWidth={3} className="text-primary">
                        everywhere
                    </RoughAnnotation>
                </span>
            </SectionHeading>
            <DemoStack />
        </div>
    )
}
