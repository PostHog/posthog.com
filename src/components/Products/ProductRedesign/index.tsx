import React, { createContext, useContext, useRef } from 'react'
import SEO from 'components/seo'
import ReaderView from 'components/ReaderView'
import useProduct from 'hooks/useProduct'
import { useProductInterest } from 'hooks/useProductInterest'
import ProgressBar from 'components/ProgressBar'
import buildProductMenuTabs from 'components/Products/ReaderViewProduct/buildProductMenuTabs'
import ProductSwitcher from 'components/Products/ReaderViewProduct/ProductSwitcher'

const ProductContext = createContext<any>(null)

export const useCurrentProduct = (): any => useContext(ProductContext)

interface ProductRedesignProps {
    productHandle: string
    children: React.ReactNode
}

/**
 * Same product-page chrome as `ProductReaderView` (sidebar tabs, product
 * switcher, SEO), with the article column left to `children`.
 *
 * The sidebar still comes from the product's `productMenu`. Give a section
 * `id` equal to a menu `slug` and the existing sidebar links scroll to it.
 */
export default function ProductRedesign({ productHandle, children }: ProductRedesignProps): JSX.Element {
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
                    <ProductContext.Provider value={productData}>{children}</ProductContext.Provider>
                </div>
            </ReaderView>
        </>
    )
}
