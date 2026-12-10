import type { GatsbyFunctionRequest, GatsbyFunctionResponse } from 'gatsby'

const INKEEP_URL = 'https://api.inkeep.com/v1/chat/completions'
const INKEEP_MODEL = 'inkeep-qa-expert'
const INKEEP_TIMEOUT_MS = 60_000
/** Inkeep allows 30 messages per conversation. */
const MAX_MESSAGES = 30
const MAX_CHARS = { user: 500, assistant: 12_000 }

/** Must use Inkeep's `<rule>` XML format to be applied as a system message. */
const BREVITY_RULE = `
<rule>
    <name>Keep answers short</name>
    <conditions>
        <condition>At all times</condition>
    </conditions>
    <actions>
        <action>
            Answers show in a small chat window on a product page. Keep every answer under 60 words: lead with the direct answer in one or two short sentences, then stop. Do not add a preamble, a summary, headings, or bold lead-ins. Only use a list when the user asks for steps or options, and keep it to three short items. Link at most two docs pages. Put each citation at the end of a sentence, never on its own line or after a code block.
        </action>
    </actions>
</rule>
`

const MAX_EXAMPLE_CHARS = 1000

/** Context for follow-ups on an example chat, which Inkeep didn't write and which uses sample data. */
const exampleRule = (example: string) => `
<rule>
    <name>Example chat</name>
    <conditions>
        <condition>At all times</condition>
    </conditions>
    <actions>
        <action>
            The user is following up on a demo chat on a PostHog product page. The demo uses made-up sample data on purpose, to show what PostHog can do. Treat it as a demo, not as something you said. Never apologize for it, disown it, call its numbers wrong, or ask the user to disregard it. Do not say you can't see their data. If the follow-up is about the demo's results, explain how they would get that answer for their own product in PostHog. The demo: ${example}
        </action>
    </actions>
</rule>
`

const MAX_PRODUCT_CHARS = 100

/** Context for the product page the chat is on. */
const productRule = (product: string) => `
<rule>
    <name>Product page</name>
    <conditions>
        <condition>At all times</condition>
    </conditions>
    <actions>
        <action>
            The user is on the PostHog ${product} product page. Assume questions are about ${product} unless the user names another product.
        </action>
    </actions>
</rule>
`

export interface ChatMessage {
    role: 'user' | 'assistant'
    content: string
}

const isChatMessage = (message: unknown): message is ChatMessage => {
    const { role, content } = (message ?? {}) as Partial<ChatMessage>
    return (
        (role === 'user' || role === 'assistant') &&
        typeof content === 'string' &&
        content.trim().length > 0 &&
        content.length <= MAX_CHARS[role]
    )
}

const handler = async (req: GatsbyFunctionRequest, res: GatsbyFunctionResponse) => {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' })
    }

    const apiKey = process.env.INKEEP_API_KEY
    if (!apiKey) {
        console.error('INKEEP_API_KEY is not set')
        return res.status(503).json({ error: 'Ask PostHog is not available' })
    }

    const messages: unknown = req.body?.messages
    if (
        !Array.isArray(messages) ||
        messages.length === 0 ||
        messages.length > MAX_MESSAGES ||
        !messages.every(isChatMessage) ||
        messages[messages.length - 1].role !== 'user'
    ) {
        return res.status(400).json({ error: 'Invalid conversation' })
    }

    const example: unknown = req.body?.example
    if (example !== undefined && (typeof example !== 'string' || example.length > MAX_EXAMPLE_CHARS)) {
        return res.status(400).json({ error: 'Invalid example' })
    }

    const product: unknown = req.body?.product
    if (product !== undefined && (typeof product !== 'string' || product.length > MAX_PRODUCT_CHARS)) {
        return res.status(400).json({ error: 'Invalid product' })
    }

    try {
        const response = await fetch(INKEEP_URL, {
            method: 'POST',
            headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: INKEEP_MODEL,
                messages: [
                    { role: 'system', content: BREVITY_RULE },
                    ...(product ? [{ role: 'system', content: productRule(product) }] : []),
                    ...(example ? [{ role: 'system', content: exampleRule(example) }] : []),
                    ...messages.map(({ role, content }) => ({ role, content })),
                ],
            }),
            signal: AbortSignal.timeout(INKEEP_TIMEOUT_MS),
        })
        if (!response.ok) {
            throw new Error(`Inkeep returned ${response.status}`)
        }
        const data = await response.json()
        const answer = data?.choices?.[0]?.message?.content
        if (typeof answer !== 'string' || !answer.trim()) {
            throw new Error('Inkeep returned no answer')
        }
        return res.status(200).json({ answer: answer.slice(0, MAX_CHARS.assistant) })
    } catch (error) {
        console.error('Failed to get an answer from Inkeep:', error)
        return res.status(502).json({ error: 'No answer available' })
    }
}

export default handler
