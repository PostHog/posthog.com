/**
 * Builds schema.org FAQPage JSON-LD from the raw MDX of an FAQ page.
 *
 * A question is either a `<FaqQuestion question="...">` tag (see components/FaqAccordion) or a
 * `### ` heading. Its answer is the text up to the closing tag or the next heading, flattened
 * to plain text: links keep their label, Markdown emphasis and list markers are dropped, and
 * JSX/HTML tags are removed. The page stays the single source of truth, so the structured data
 * cannot drift from what people read.
 */
export type FaqEntry = { question: string; answer: string }

const toPlainText = (markdown: string): string =>
    markdown
        // Code fences keep their code, without the fence or its language name.
        .replace(/```[a-z]*\n?/g, '')
        // Inline code keeps its text. Angle brackets go, so `<head>` is not read as a tag below.
        .replace(/`([^`]*)`/g, (_, code: string) => code.replace(/[<>]/g, ''))
        // JSX/HTML tags, keeping any text between them.
        .replace(/<[^>]+>/g, ' ')
        // [label](url) -> label
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
        // Bold markers.
        .replace(/(\*\*|__)/g, '')
        // List markers at the start of a line.
        .replace(/^\s*(?:[-*]|\d+\.)\s+/gm, '')
        .replace(/\s+/g, ' ')
        .trim()

export const parseFaqEntries = (rawBody: string): FaqEntry[] => {
    // Drop the frontmatter block, if the raw body still has it.
    const body = rawBody.replace(/^---\n[\s\S]*?\n---\n/, '')
    const entries: FaqEntry[] = []
    let question: string | null = null
    let answerLines: string[] = []

    const flush = () => {
        const answer = question ? toPlainText(answerLines.join('\n')) : ''
        if (question && answer) entries.push({ question, answer })
        question = null
        answerLines = []
    }

    for (const line of body.split('\n')) {
        const tag = line.match(/^\s*<FaqQuestion\s+question="([^"]+)"\s*>\s*$/)
        if (tag) {
            flush()
            question = toPlainText(tag[1])
        } else if (/^\s*<\/FaqQuestion>/.test(line)) {
            flush()
        } else if (/^#{1,3}\s/.test(line)) {
            flush()
            const heading = line.match(/^###\s+(.+?)\s*$/)
            if (heading) question = toPlainText(heading[1])
        } else if (question) {
            answerLines.push(line)
        }
    }
    flush()
    return entries
}

export const buildFaqStructuredData = (rawBody: string): Record<string, unknown> | undefined => {
    const entries = parseFaqEntries(rawBody)
    if (!entries.length) return undefined
    return {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: entries.map(({ question, answer }) => ({
            '@type': 'Question',
            name: question,
            acceptedAnswer: { '@type': 'Answer', text: answer },
        })),
    }
}
