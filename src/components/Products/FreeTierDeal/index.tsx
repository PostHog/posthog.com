import React from 'react'
import { IconBrowser, IconPhone, IconTerminal } from '@posthog/icons'
import { IconMCP, IconSlack } from 'components/OSIcons'
import { Card } from 'components/UI/Card'
import { Emphasis } from 'components/UI/Emphasis'
import { ProductCTAs } from 'components/Products/ProductHero/CTAs'
import { useCurrentProduct } from 'components/Products/ProductRedesign/context'
import { SectionHeading } from 'components/Products/ReaderViewProduct/helpers'
import DealSign from './DealSign'

const SURFACES = [
    { name: 'Web', description: 'Ask PostHog AI, or build it yourself', Icon: IconBrowser },
    { name: 'Slack', description: 'Tag PostHog in any channel or thread', Icon: IconSlack },
    { name: 'CLI', description: 'Query from your terminal', Icon: IconTerminal },
    { name: 'Mobile', description: 'iOS and Android', Icon: IconPhone },
    { name: 'MCP', description: 'Ask questions in Claude, Codex, wherever', Icon: IconMCP },
]

const short = new Intl.NumberFormat('en-US', { notation: 'compact' })
const long = new Intl.NumberFormat('en-US', { notation: 'compact', compactDisplay: 'long' })

export default function FreeTierDeal(): JSX.Element | null {
    const { freeLimit, unit, wizardCommand } = useCurrentProduct() ?? {}
    if (!freeLimit || !unit) return null
    return (
        <div>
            <SectionHeading lede={`Your first ${short.format(freeLimit)} ${unit}s are free, every month.`}>
                <Emphasis color="tangerine" className="text-brand-tangerine">
                    Warning:
                </Emphasis>{' '}
                a dangerously good deal
            </SectionHeading>
            <div className="flex @4xl:flex-row flex-col gap-8">
                <div>
                    <ul className="m-0 grid list-none @md:grid-cols-2 gap-x-5 gap-y-6 p-0">
                        {SURFACES.map(({ name, description, Icon }) => (
                            <li key={name} className="flex items-start gap-4">
                                <Card.Root padding="none" className="size-11 shrink-0 items-center justify-center">
                                    <Icon className="size-5 text-secondary" />
                                </Card.Root>
                                <div>
                                    <strong className="block text-base font-semibold leading-tight text-secondary">
                                        {name}
                                    </strong>
                                    <span className="mt-0.5 block text-xs leading-snug text-muted">{description}</span>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="flex @4xl:items-end gap-6 self-end relative flex-shrink-0 @4xl:max-w-md @5xl:max-w-lg w-full @4xl:mt-0 @4xl:flex-row flex-col">
                    <DealSign
                        allowance={`${long.format(freeLimit)} ${unit}s`}
                        className="w-full max-w-2xl @4xl:absolute relative -bottom-4 @4xl:mt-0 -mt-4"
                    />
                    <div className="w-full [&>div>div]:justify-end @4xl:relative absolute bottom-0 right-0">
                        <ProductCTAs wizardCommand={wizardCommand} links={[]} />
                    </div>
                </div>
            </div>
        </div>
    )
}
