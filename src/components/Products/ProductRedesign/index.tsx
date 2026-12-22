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
import Demos from 'components/Products/Demos'
import OpinionPages from 'components/Products/OpinionPages'
import CustomerReviews from 'components/Products/CustomerReviews'
import ProductTeam from 'components/Products/ProductTeam'
import ProductFAQ from 'components/Products/ProductFAQ'
import { ProductContext } from './context'
import {
    IconChat,
    IconEye,
    IconGear,
    IconPlug,
    IconNewspaper,
    IconPeople,
    IconQuestion,
    IconStar,
} from '@posthog/icons'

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
 * `sections` drives both the page and the sidebar, so the two stay in sync.
 * The product's `productMenu` is left alone because the live product page
 * renders from it.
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

    const sections = [
        {
            slug: 'overview',
            name: 'Overview',
            icon: <IconEye className="size-4" />,
            className: '',
            content: <ProductHero />,
        },
        examples && {
            slug: 'ask-anything',
            name: 'Ask PostHog',
            icon: <IconChat className="size-4" />,
            className: 'relative z-10 mt-12 @3xl:mt-6',
            content: <AskPostHog intro={examples.intro} chats={examples.chats} />,
        },
        { slug: 'how-it-works', name: 'How it works', icon: <IconGear className="size-4" />, content: <HowItWorks /> },
        productData.freeLimit &&
            productData.unit && {
                slug: 'demos',
                name: 'In your tools',
                icon: <IconPlug className="size-4" />,
                content: <Demos />,
            },
        productData.opinions?.length && {
            slug: 'opinions',
            name: 'Why PostHog?',
            icon: <IconNewspaper className="size-4" />,
            content: <OpinionPages />,
        },
        {
            slug: 'reviews',
            name: 'Customer reviews',
            hideFromNav: true,
            icon: <IconStar className="size-4" />,
            content: <CustomerReviews />,
        },
        { slug: 'team', name: 'Meet the team', icon: <IconPeople className="size-4" />, content: <ProductTeam /> },
        {
            slug: 'faq',
            name: 'FAQ',
            icon: <IconQuestion className="size-4" />,
            prose: true,
            content: <ProductFAQ />,
        },
    ].filter(Boolean) as {
        slug: string
        name: string
        icon: React.ReactElement
        className?: string
        hideFromNav?: boolean
        prose?: boolean
        content: React.ReactNode
    }[]

    const menuTabs = buildProductMenuTabs({
        productData: {
            ...productData,
            productMenu: sections.map(({ slug, name, icon, hideFromNav }) => ({ slug, name, icon, hideFromNav })),
        },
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
                        {sections.map(({ slug, className = 'mt-20', prose, content }) => (
                            <section
                                key={slug}
                                id={slug}
                                className={`${prose ? '' : 'not-prose'} scroll-mt-20 ${className}`}
                            >
                                {content}
                            </section>
                        ))}
                    </ProductContext.Provider>
                </div>
            </ReaderView>
        </>
    )
}
