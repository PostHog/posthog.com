import React from 'react'
import { useCurrentProduct } from 'components/Products/ProductRedesign/context'
import { SectionHeading } from 'components/Products/ReaderViewProduct/helpers'
import { Emphasis } from 'components/UI/Emphasis'
import DemoStack from './DemoStack'

const short = new Intl.NumberFormat('en-US', { notation: 'compact' })

export default function Demos(): JSX.Element | null {
    const { freeLimit, unit } = useCurrentProduct() ?? {}
    if (!freeLimit || !unit) return null
    return (
        <div>
            <SectionHeading
                className="[&>p]:max-w-none"
                lede={
                    <>
                        In the web app, in Slack, from your terminal, or through your AI agent.{' '}
                        <Emphasis>
                            {short.format(freeLimit)} free {unit}s every month.
                        </Emphasis>
                    </>
                }
            >
                Use PostHog everywhere
            </SectionHeading>
            <DemoStack />
        </div>
    )
}
