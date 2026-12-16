import React from 'react'
import { ProductCTAs } from 'components/Products/ProductHero/CTAs'
import { useCurrentProduct } from 'components/Products/ProductRedesign/context'
import { SectionHeading } from 'components/Products/ReaderViewProduct/helpers'
import { RoughAnnotation } from 'components/UI/RoughAnnotation'
import DemoStack from './DemoStack'

const short = new Intl.NumberFormat('en-US', { notation: 'compact' })

export default function Demos(): JSX.Element | null {
    const { freeLimit, unit, wizardCommand, webAction } = useCurrentProduct() ?? {}
    if (!freeLimit || !unit || !webAction) return null
    return (
        <div>
            <SectionHeading
                className="[&>p]:max-w-none"
                lede={`In the web app, in Slack, from your terminal, or through your AI agent. Free for your first ${short.format(
                    freeLimit
                )} ${unit}s every month.`}
            >
                {webAction},{' '}
                <RoughAnnotation type="underline" color="brand" strokeWidth={3}>
                    anywhere
                </RoughAnnotation>
            </SectionHeading>
            <DemoStack />
            <div className="mt-8">
                <ProductCTAs wizardCommand={wizardCommand} links={[]} />
            </div>
        </div>
    )
}
