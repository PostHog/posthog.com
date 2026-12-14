import React, { useRef } from 'react'
import SEO from 'components/seo'
import ReaderView from 'components/ReaderView'
import useProduct from 'hooks/useProduct'
import { useProductInterest } from 'hooks/useProductInterest'
import ProgressBar from 'components/ProgressBar'
import buildProductMenuTabs from 'components/Products/ReaderViewProduct/buildProductMenuTabs'
import ProductSwitcher from 'components/Products/ReaderViewProduct/ProductSwitcher'
import ProductHero from 'components/Products/ProductHero'
import AskPostHog from 'components/Products/AskPostHog'
import HowItWorks from 'components/Products/HowItWorks'
import FreeTierDeal from 'components/Products/FreeTierDeal'
import OpinionPages from 'components/Products/OpinionPages'
import CustomerReviews from 'components/Products/CustomerReviews'
import ProductTeam from 'components/Products/ProductTeam'
import ProductFAQ from 'components/Products/ProductFAQ'
import { ProductContext } from './context'

export { useCurrentProduct } from './context'

interface ProductRedesignProps {
    /** Handle from `useProduct`, e.g. `product_analytics`. */
    productHandle: string
}

/**
 * Same product-page chrome as `ProductReaderView` (sidebar tabs, product
 * switcher, SEO). Everything below comes from product data: the hero
 * (`hero`) as the `overview` section, then the "Ask PostHog" section if the
 * product has `ai.examples`.
 *
 * The sidebar still comes from the product's `productMenu`. Give a section
 * `id` equal to a menu `slug` and the existing sidebar links scroll to it.
 */
export default function ProductRedesign({ productHandle }: ProductRedesignProps): JSX.Element {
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

    const examples = productData.ai?.examples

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
                padding={false}
                menuTabs={menuTabs}
                productSelect={<ProductSwitcher activeHandle={productData.handle} surface="product" />}
            >
                <div
                    ref={contentRef}
                    className="mx-auto w-full max-w-7xl p-4 @lg/reader-content-container:px-6 @2xl/reader-content-container:px-8 @3xl/reader-content-container:px-10"
                >
                    <ProductContext.Provider value={productData}>
                        <section id="overview" className="not-prose scroll-mt-20">
                            <ProductHero />
                        </section>
                        {examples && (
                            <section id="ask-anything" className="not-prose relative z-10 mt-12 scroll-mt-20 @3xl:mt-6">
                                <AskPostHog intro={examples.intro} chats={examples.chats} />
                            </section>
                        )}
                        <section id="how-it-works" className="not-prose mt-20 scroll-mt-20">
                            <HowItWorks />
                        </section>
                        <section id="free-tier" className="not-prose mt-20 scroll-mt-20">
                            <FreeTierDeal />
                        </section>
                        <section id="opinions" className="not-prose mt-20 scroll-mt-20">
                            <OpinionPages />
                        </section>
                        <section id="reviews" className="not-prose mt-20 scroll-mt-20">
                            <CustomerReviews />
                        </section>
                        <section id="team" className="not-prose mt-20 scroll-mt-20">
                            <ProductTeam />
                        </section>
                        <section id="faq" className="mt-20 scroll-mt-20">
                            <ProductFAQ />
                        </section>
                    </ProductContext.Provider>
                </div>
            </ReaderView>
        </>
    )
}
