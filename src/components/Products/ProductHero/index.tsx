import React from 'react'
import Link from 'components/Link'
import { ProductCTAs } from './CTAs'
import { Emphasis } from 'components/UI/Emphasis'
import type { EmphasisColor } from 'components/UI/Emphasis'
import { PRODUCT_SURFACE_H1 } from 'components/Products/ReaderViewProduct/helpers'

export { default as ProductAnalyticsVisual } from './ProductAnalytics'
export { default as FreeTierReceipt } from './FreeTierReceipt'

interface ProductHeroProps {
    title: string
    description: React.ReactNode
    color?: EmphasisColor
    wizardCommand?: string
    visual?: React.ReactNode
    aside?: React.ReactNode
}

export default function ProductHero({
    title,
    description,
    color = 'blue',
    wizardCommand,
    visual,
    aside,
}: ProductHeroProps): JSX.Element {
    return (
        <div className="@container relative @3xl:min-h-[26rem]">
            <div className="relative z-10 max-w-md space-y-6 @3xl:space-y-36">
                <div className="space-y-4">
                    <h1 className={`${PRODUCT_SURFACE_H1} m-0`}>
                        <Emphasis color={color}>{title}</Emphasis>
                    </h1>
                    <p className="m-0 text-lg leading-relaxed">{description}</p>
                </div>
                <div>
                    <ProductCTAs wizardCommand={wizardCommand} links={[]} />
                    <p className="mt-3 mb-0 text-xs text-secondary">
                        If you're feeling a bit <s>Enterprisey</s> old school why not{' '}
                        <Link to="/demo" state={{ newWindow: true }} className="font-semibold text-primary underline">
                            watch our demo
                        </Link>
                    </p>
                </div>
            </div>
            {visual}
            {aside && (
                <div className="relative mt-8 flex justify-center @3xl:absolute @3xl:right-4 @3xl:bottom-0 @3xl:mt-0">
                    {aside}
                </div>
            )}
        </div>
    )
}
