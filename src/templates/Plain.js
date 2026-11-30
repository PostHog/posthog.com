import { MDXProvider } from '@mdx-js/react'
import { FeatureSnapshot } from 'components/FeatureSnapshot'
import { ProductScreenshot } from 'components/ProductScreenshot'
import { ProductVideo } from 'components/ProductVideo'
import Link from 'components/Link'
import { PrivateLink } from 'components/PrivateLink'
import ImageSlider from 'components/ImageSlider'
import { Hero } from 'components/Hero'
import { Check, Close } from 'components/Icons/Icons'
import Layout from 'components/Layout'
import { Section } from 'components/Section'
import { SEO } from 'components/seo'
import TutorialsSlider from 'components/TutorialsSlider'
import TutorialsList from 'components/TutorialsList'
import { graphql } from 'gatsby'
import { MDXRenderer } from 'gatsby-plugin-mdx'
import React from 'react'
import { MdxCodeBlock } from '../components/CodeBlock'
import { shortcodes } from '../mdxGlobalComponents'
import { OverflowXSection } from '../components/OverflowXSection'
import { Tweet } from 'components/Tweet'
import ReaderView from 'components/ReaderView'
import Slugger from 'github-slugger'
import { buildFaqStructuredData } from '../lib/faqStructuredData'
import { FaqGroup, FaqQuestion } from 'components/FaqAccordion'

const A = (props) => <Link {...props} />

// Same shape and slugs as formatToc in gatsby/createPages.ts, so the links match the heading ids.
const formatToc = (headings = []) => {
    const slugger = new Slugger()
    return headings
        .filter(({ depth }) => depth === 2 || depth === 3)
        .map(({ depth, value }) => ({ depth: depth - 2, url: slugger.slug(value), value }))
}

export default function Plain({ data }) {
    const { pageData } = data
    const { body, excerpt, headings, rawBody } = pageData
    const {
        title,
        featuredImage,
        showTitle,
        width = 'sm',
        noindex,
        images,
        isInFrame,
        seo,
        showToc,
        faqSchema,
    } = pageData?.frontmatter
    // Both are opt-in through frontmatter, so other plain pages render exactly as before.
    const tableOfContents = showToc ? formatToc(headings) : undefined
    const structuredData = faqSchema ? buildFaqStructuredData(rawBody || '') : undefined
    const components = {
        pre: MdxCodeBlock,
        Hero,
        Section,
        ProductScreenshot,
        ProductVideo,
        FeatureSnapshot,
        PrivateLink,
        OverflowXSection,
        Check,
        Close,
        a: A,
        TutorialsSlider,
        TutorialsList,
        ImageSlider,
        FaqGroup,
        FaqQuestion,
        ...shortcodes,
    }

    return (
        <ReaderView hideLeftSidebar tableOfContents={tableOfContents}>
            <SEO
                title={seo?.metaTitle || title + ' - PostHog'}
                description={seo?.metaDescription || excerpt}
                article
                image={featuredImage?.publicURL}
                noindex={isInFrame || noindex}
                structuredData={structuredData}
            />
            <section className="py-12">
                {showTitle && <h1 className="text-center">{title}</h1>}
                <MDXProvider components={components}>
                    <MDXRenderer images={images}>{body}</MDXRenderer>
                </MDXProvider>
            </section>
        </ReaderView>
    )
}

export const query = graphql`
    query PlainLayout($id: String!) {
        pageData: mdx(id: { eq: $id }) {
            body
            rawBody
            headings {
                depth
                value
            }
            excerpt(pruneLength: 150)
            fields {
                slug
            }
            frontmatter {
                title
                showTitle
                featuredImageType
                featuredImage {
                    publicURL
                }
                images {
                    childImageSharp {
                        gatsbyImageData
                    }
                }
                width
                noindex
                isInFrame
                showToc
                faqSchema
                seo {
                    ...SEOFragment
                }
            }
        }
    }
`
