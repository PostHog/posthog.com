import React, { useRef } from 'react'
import SEO from 'components/seo'
import ReaderView from 'components/ReaderView'
import useProduct from 'hooks/useProduct'
import { useProductInterest } from 'hooks/useProductInterest'
import ProgressBar from 'components/ProgressBar'
import buildProductMenuTabs from 'components/Products/ReaderViewProduct/buildProductMenuTabs'
import ProductSwitcher from 'components/Products/ReaderViewProduct/ProductSwitcher'
import ProductHero from 'components/Products/ProductHero'
import { ProductContext } from './context'

export { useCurrentProduct } from './context'

interface ProductRedesignProps {
    /** Handle from `useProduct`, e.g. `product_analytics`. */
    productHandle: string
    /** Hero section at the top of the page. Title, buttons, and free tier receipt come from product data. */
    hero: {
        /** Sentence under the product name. */
        description: React.ReactNode
        /** Product-specific art, e.g. `ProductAnalyticsVisual`. Positions itself. */
        visual?: React.ReactNode
    }
}

/**
 * Same product-page chrome as `ProductReaderView` (sidebar tabs, product
 * switcher, SEO). Renders the hero as the `overview` section.
 *
 * The sidebar still comes from the product's `productMenu`. Give a section
 * `id` equal to a menu `slug` and the existing sidebar links scroll to it.
 */
export default function ProductRedesign({ productHandle, hero }: ProductRedesignProps): JSX.Element {
    const productData = useProduct({ handle: productHandle }) as any

    useProductInterest(productData?.slug)

    const contentRef = useRef<HTMLDivElement>(null)

    if (!productData) {
        return (
            <div className="size-full flex items-center justify-center">
                <ProgressBar title="product" />
            </div>
        )
    }

    const menuTabs = buildProductMenuTabs({
        productData,
        contentRef,
        activeSurface: 'product',
    })

    return (
        <>
            <SEO
                title={productData?.seo?.title}
                description={productData?.seo?.description}
                image={productData?.seo?.image || `/images/og/default.png`}
            />
            <ReaderView
                title={productData?.name}
                hideTitle
                proseSize="lg"
                showQuestions={false}
                menuTabs={menuTabs}
                productSelect={<ProductSwitcher activeHandle={productData.handle} surface="product" />}
            >
                <div ref={contentRef} className="w-full">
                    <ProductContext.Provider value={productData}>
                        <section id="overview" className="not-prose scroll-mt-20">
                            <ProductHero description={hero.description} visual={hero.visual} />
                        </section>
                    </ProductContext.Provider>
                </div>
            </ReaderView>
        </>
    )
}
