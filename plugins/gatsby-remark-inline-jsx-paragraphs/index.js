const visit = require('unist-util-visit')

const PARAGRAPH_REGEX = /^<p[\s>]/i
const INLINE_JSX_REGEX = /^<([A-Z][\w.]*)\b/

const hasMatchingClosingTag = (value) => {
    const trimmedValue = value.trim()
    const openingMatch = trimmedValue.match(INLINE_JSX_REGEX)
    if (!openingMatch) {
        return false
    }

    const tagName = openingMatch[1]
    const closingTagRegex = new RegExp(`<\\/${tagName}>`)
    const selfClosingRegex = new RegExp(`^<${tagName}\\b[^>]*\\/>`)

    return closingTagRegex.test(trimmedValue) || selfClosingRegex.test(trimmedValue)
}

const shouldWrapLine = (rawValue = '') => {
    if (typeof rawValue !== 'string') {
        return false
    }

    const trimmedValue = rawValue.trim()

    if (!trimmedValue) {
        return false
    }

    // Ignore anything that is already wrapped in a paragraph.
    if (PARAGRAPH_REGEX.test(trimmedValue)) {
        return false
    }

    // Only consider JSX components that are declared inline (single line).
    if (!INLINE_JSX_REGEX.test(trimmedValue) || trimmedValue.includes('\n')) {
        return false
    }

    // Skip plain HTML elements (lowercase) by requiring our components to start with a capital letter.
    if (!/[A-Z]/.test(trimmedValue.charAt(1))) {
        return false
    }

    return hasMatchingClosingTag(trimmedValue)
}

// True when the line holds one component and no other text, such as <NewsletterForm />
const isLoneComponent = (value) => {
    const tagName = value.match(INLINE_JSX_REGEX)[1]
    // A prop value can hold JSX, such as manual={<InstallPicker />}
    const line = value.replace(/\{[^{}]*\}/g, '')
    const [firstElement] =
        line.match(new RegExp(`^<${tagName}\\b[^>]*/>`)) ??
        line.match(new RegExp(`^<${tagName}\\b.*?</${tagName}>`)) ??
        []

    return firstElement === line
}

const wrapLine = (value) => {
    const leadingWhitespace = value.match(/^\s*/)?.[0] ?? ''
    const trailingWhitespace = value.match(/\s*$/)?.[0] ?? ''
    const trimmedValue = value.trim()

    // Most components render a block, such as a <div>, an <ol>, or a <table>. The browser closes a <p> before a block, so
    // the DOM differs from the server HTML, and React discards that HTML and renders the full page again. A <div> can
    // hold a block or inline content.
    const [open, close] = isLoneComponent(trimmedValue) ? ['<div className="mdx-block">', '</div>'] : ['<p>', '</p>']

    return `${leadingWhitespace}${open}${trimmedValue}${close}${trailingWhitespace}`
}

const isTopLevelNode = (parent) => !parent || parent.type === 'root'

module.exports = ({ markdownAST, markdownNode }) => {
    // Pocket guides lay themselves out: wrapping their block JSX (figures, lists) in <p>
    // produces invalid nesting like <p><figure> and breaks hydration.
    if (/\/contents\/learn\/[^/]+\/pocket-guide\//.test(markdownNode?.fileAbsolutePath || '')) {
        return markdownAST
    }

    visit(markdownAST, (node, _index, parent) => {
        if (!node || typeof node.value !== 'string') {
            return
        }

        const isHtmlNode = node.type === 'html' || node.type === 'jsx'

        if (!isHtmlNode || !isTopLevelNode(parent) || !shouldWrapLine(node.value)) {
            return
        }

        node.value = wrapLine(node.value)
    })

    return markdownAST
}
