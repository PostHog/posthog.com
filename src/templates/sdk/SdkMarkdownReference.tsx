import React from 'react'
import { graphql } from 'gatsby'
import ReactMarkdown, { Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeRaw from 'rehype-raw'
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize'
import GithubSlugger from 'github-slugger'
import visit from 'unist-util-visit'
import ReaderView from 'components/ReaderView'
import SEO from 'components/seo'
import Link from 'components/Link'
import { Blockquote } from 'components/BlockQuote'
import { SingleCodeBlock } from 'components/CodeBlock'
import { Heading } from 'components/Heading'
import { InlineCode } from 'components/InlineCode'
import { OverflowXSection } from 'components/OverflowXSection'
import { safeReferenceAnchorId, unwrapSanitizedAnchorId } from 'components/SdkReferences/utils'

// An SDK reference that the SDK repo generates and Strapi stores as Markdown. It renders as plain
// Markdown, never as MDX, so a page can't run code. Its raw HTML, such as <details>, is sanitized.

const HEADINGS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6']

// The default schema drops a code block's `language-*` class, which picks its highlighting.
const schema = { ...defaultSchema, attributes: { ...defaultSchema.attributes, code: ['className'] } }

const text = (node): string =>
    !node ? '' : node.type === 'text' ? node.value : (node.children || []).map(text).join('')

/** Gives each heading the ID that gatsby-remark-autolink-headers gives an MDX page, which the table of contents links to. */
const headingIds = () => (tree) => {
    const slugger = new GithubSlugger()
    visit(tree, 'element', (node) => {
        if (HEADINGS.includes(node.tagName)) {
            node.properties.id = safeReferenceAnchorId(slugger.slug(text(node)))
            visit(node, 'element', (child) => {
                if (child.tagName === 'code') {
                    const existing = Array.isArray(child.properties?.className)
                        ? child.properties.className
                        : typeof child.properties?.className === 'string'
                        ? child.properties.className.split(' ')
                        : []
                    child.properties = { ...child.properties, className: [...existing, 'heading-code'] }
                }
            })
        } else {
            const unwrapped = unwrapSanitizedAnchorId(node.properties?.id)
            if (unwrapped) node.properties.id = unwrapped
        }
        const href = node.tagName === 'a' && node.properties?.href
        if (typeof href === 'string' && href.startsWith('#')) {
            node.properties.href = `#${safeReferenceAnchorId(href.slice(1))}`
        }
    })
}

const components: Partial<Components> = {
    ...Object.fromEntries(HEADINGS.map((as) => [as, ({ node, ...props }) => <Heading as={as} {...(props as any)} />])),
    // A code block. Its language is the code element's `language-*` class.
    pre: ({ node }) => {
        // The sanitizer can leave a code block empty, such as a <pre> that held only an <iframe>.
        const code = node.children.find((child: any) => child.type === 'element' && child.tagName === 'code') as any
        if (!code) return null
        const className = (code?.properties?.className || []).find((name) => name.startsWith('language-'))
        return (
            <SingleCodeBlock language={className?.slice('language-'.length) || ''}>
                {text(code).trimEnd()}
            </SingleCodeBlock>
        )
    },
    code: ({ node, inline, className, ...props }) => {
        const classList = Array.isArray(className)
            ? className
            : typeof className === 'string'
            ? className.split(' ')
            : []
        if (classList.includes('heading-code')) {
            return <code className="font-mono font-semibold text-primary bg-transparent border-0 p-0" {...props} />
        }
        return <InlineCode className={className} {...props} />
    },
    a: ({ node, ...props }) =>
        props.href ? (
            <Link
                {...props}
                externalNoIcon={typeof props.href === 'string' && /\.md(?:$|[?#])/.test(props.href) ? true : undefined}
            />
        ) : (
            <a
                {...props}
                aria-hidden={props.id && !props.children ? 'true' : undefined}
                className={
                    props.id && !props.children
                        ? `scroll-mt-[108px]${props.className ? ` ${props.className}` : ''}`
                        : props.className
                }
            />
        ),
    blockquote: ({ node, ...props }) => <Blockquote {...props} />,
    table: ({ node, ...props }) => (
        <OverflowXSection>
            <table {...props} />
        </OverflowXSection>
    ),
}

// Resizing the window rerenders the page, so the Markdown parses again only when the body changes.
const Markdown = React.memo(function Markdown({ markdown }: { markdown: string }) {
    return (
        // rehype-sanitize sanitizes the HTML that rehype-raw parses, so no raw HTML is trusted.
        // nosemgrep: typescript.react.security.react-markdown-insecure-html.react-markdown-insecure-html
        <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeRaw, [rehypeSanitize, schema], headingIds] as any}
            components={components}
        >
            {markdown}
        </ReactMarkdown>
    )
})

const renderMarkdown = (markdown: string) => <Markdown markdown={markdown} />

export default function SdkMarkdownReference({ data: { sdkMarkdownReference } }) {
    const { title, body, tableOfContents, contentMaxWidthClass } = sdkMarkdownReference
    return (
        <>
            <SEO title={`${title} - PostHog`} />
            <ReaderView
                body={{ type: 'mdx', content: body }}
                title={title}
                tableOfContents={tableOfContents?.map((entry) => ({
                    ...entry,
                    url: safeReferenceAnchorId(entry.url),
                }))}
                renderMdx={renderMarkdown}
                contentMaxWidthClass={contentMaxWidthClass}
                showSurvey
                // The reference lists dozens of sections, so the Jump to panel holds them, not an inline list.
            />
        </>
    )
}

export const query = graphql`
    query SdkMarkdownReference($id: String!) {
        sdkMarkdownReference(id: { eq: $id }) {
            title
            body
            contentMaxWidthClass
            tableOfContents {
                value
                url
                depth
            }
        }
    }
`
