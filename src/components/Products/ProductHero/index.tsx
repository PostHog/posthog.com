import React from 'react'
import Link from 'components/Link'
import { ProductCTAs } from './CTAs'
import FreeTierReceipt from './FreeTierReceipt'
import { Emphasis } from 'components/UI/Emphasis'
import type { EmphasisColor } from 'components/UI/Emphasis'
import { PRODUCT_SURFACE_H1 } from 'components/Products/ReaderViewProduct/helpers'
import { useCurrentProduct } from 'components/Products/ProductRedesign/context'

export { default as ProductAnalyticsVisual } from './ProductAnalytics'

interface ProductHeroProps {
    description: React.ReactNode
    color?: EmphasisColor
    visual?: React.ReactNode
}

export default function ProductHero({ description, color = 'blue', visual }: ProductHeroProps): JSX.Element {
    const { name, wizardCommand } = useCurrentProduct() ?? {}
    return (
        <div className="@container relative @3xl:min-h-[26rem]">
            <div className="relative z-10 max-w-md space-y-6 @3xl:space-y-36">
                <div className="space-y-4">
                    <h1 className={`${PRODUCT_SURFACE_H1} m-0`}>
                        <Emphasis color={color}>{name}</Emphasis>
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
            <div className="relative mt-8 flex justify-center @3xl:absolute @3xl:right-4 @3xl:bottom-0 @3xl:mt-0">
                <FreeTierReceipt />
            </div>
        </div>
    )
}
