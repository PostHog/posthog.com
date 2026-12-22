import React from 'react'
import { ProductCTAs } from './CTAs'
import FreeTierReceipt from './FreeTierReceipt'
import { Emphasis } from 'components/UI/Emphasis'
import type { EmphasisColor } from 'components/UI/Emphasis'
import { PRODUCT_SURFACE_H1 } from 'components/Products/ReaderViewProduct/helpers'
import { useCurrentProduct } from 'components/Products/ProductRedesign/context'

interface ProductHeroProps {
    color?: EmphasisColor
}

export default function ProductHero({ color = 'blue' }: ProductHeroProps): JSX.Element {
    const { name, wizardCommand, hero } = useCurrentProduct() ?? {}
    return (
        <div className="@container relative @3xl:min-h-[24rem]">
            <div className="relative z-10 max-w-md space-y-6 @3xl:space-y-36">
                <div className="space-y-4">
                    <h1
                        className={`${PRODUCT_SURFACE_H1} m-0 @3xl:whitespace-nowrap @3xl:!text-[1.75rem] @5xl:!text-4xl`}
                    >
                        {hero?.title ?? <Emphasis color={color}>{name}</Emphasis>}
                    </h1>
                    <p className="m-0 text-lg leading-relaxed @3xl:w-[34rem]">{hero?.description}</p>
                </div>
                <ProductCTAs wizardCommand={wizardCommand} links={[]} />
            </div>
            {hero?.visual}
            <div className="relative mt-8 -mb-32 flex justify-center @3xl:absolute @3xl:mb-0 @3xl:right-4 @3xl:-bottom-24 @3xl:mt-0">
                <FreeTierReceipt />
            </div>
        </div>
    )
}
