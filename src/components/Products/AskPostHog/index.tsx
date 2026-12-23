import React, { useEffect, useRef, useState } from 'react'
import { Logo } from '@posthog/brand/logo'
import { IconChat, IconPlus, IconSend } from '@posthog/icons'
import type { Components } from 'react-markdown'
import type { ChatMessage } from 'api/ask-posthog'
import Link from 'components/Link'
import Markdown from 'components/Markdown'
import { ScrollArea } from 'components/UI/ScrollArea'
import { Tooltip } from 'components/UI/Tooltip'
import { colorEmphasis, colorFill, colorText } from 'components/UI/colors'
import type { ColorName } from 'components/UI/colors'
import { PRODUCT_PANEL, SectionHeading } from 'components/Products/ReaderViewProduct/helpers'
import { useCurrentProduct } from 'components/Products/ProductRedesign/context'
import { Emphasis } from 'components/UI/Emphasis'
export interface AskPostHogChat {
    /** Name shown when there's no `feature`, e.g. `correlation`. */
    topic: string
    icon: React.ReactNode
    /** Entry from the product's `features` data, e.g. `features.funnels`. Fills the sidebar headline and follow-ups. */
    feature?: { title: string; headline?: string; features?: { title: string; description?: React.ReactNode }[] }
    color: ColorName
    prompt: string
    answer: string
    explanation: string
    docsUrl: string
    /** Small chart for the answer, e.g. `<FunnelChart />`. */
    visual: React.ReactNode
    /** The question and answer for a follow-up chip in this chat, by sub-feature title. A chip without one asks "What about…?" and shows the sub-feature's description. */
    followUps?: Record<string, { question: string; answer: string }>
}

interface AskPostHogProps {
    /** Sentence at the top of the card. */
    intro: React.ReactNode
    chats: AskPostHogChat[]
}

const featureName = (chat: AskPostHogChat) => chat.feature?.title ?? chat.topic

const USER_BUBBLE = 'm-0 ml-auto max-w-[85%] rounded-md bg-[rgb(var(--text-primary)/0.08)] px-3 py-2 text-sm'

const followUpPrompt = (title: string) => `What about ${title.charAt(0).toLowerCase()}${title.slice(1)}?`
/** Index of the "New chat" item, the visitor's own chat with Inkeep instead of an example. */
const NEW_CHAT = -1
const MAX_QUESTION_CHARS = 500
/** Inkeep allows 30 messages per conversation. */
const MAX_MESSAGES = 30
/** This section is `not-prose`, so answers style their markdown themselves. */
const ANSWER_MARKDOWN =
    'min-w-0 text-sm break-words [&>*:first-child]:mt-0 [&>*:last-child]:mb-0 [&_p]:my-2 [&_strong]:font-semibold [&_a]:font-semibold [&_a]:text-red dark:[&_a]:text-yellow [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5 [&_li]:my-1 [&_pre]:my-2 [&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:border [&_pre]:border-primary [&_pre]:bg-accent [&_pre]:p-3 [&_pre]:text-[13px]'

const CITATION = /^\((\d+)\)$/

/** Inkeep cites sources as `[(1)](url)` links. Show them as small numbered badges. */
const answerComponents: Partial<Components> = {
    a: ({ href = '', children }) => {
        const citation = String(children).match(CITATION)
        return citation ? (
            <Link
                to={href}
                aria-label={`Source ${citation[1]}`}
                className="ml-0.5 inline-flex size-4 items-center justify-center rounded-sm bg-accent align-text-top text-[10px] !text-secondary"
            >
                {citation[1]}
            </Link>
        ) : (
            <Link to={href}>{children}</Link>
        )
    },
}

/** Ends text descriptions with a period. Descriptions can also be JSX, which is left as is. */
const asSentence = (description: React.ReactNode) =>
    typeof description === 'string' ? description.replace(/\.?$/, '.') : description

function StatusDot({ read }: { read: boolean }) {
    const status = read ? 'Completed' : 'Unread'
    return (
        <Tooltip.Root>
            <Tooltip.Trigger
                render={
                    <span
                        className={`block size-2 shrink-0 rounded-full ${
                            read ? 'border border-current opacity-60' : 'bg-red'
                        }`}
                    />
                }
            >
                <span className="sr-only">{status}</span>
            </Tooltip.Trigger>
            <Tooltip.Popup>{status}</Tooltip.Popup>
        </Tooltip.Root>
    )
}

function DocsLink({ chat }: { chat: AskPostHogChat }) {
    return (
        <Link to={chat.docsUrl} state={{ newWindow: true }} className="font-semibold text-red dark:text-yellow">
            Read the docs →
        </Link>
    )
}

function AssistantName() {
    return (
        <div className="-mb-2 flex items-center gap-2 text-sm font-semibold">
            <span className="inline-flex size-6 items-center justify-center rounded-full border border-primary bg-white [&_svg]:!h-auto [&_svg]:!w-4">
                <Logo layout="logomark" />
            </span>
            PostHog AI
        </div>
    )
}

/** The feature behind the answer and why it helps, set off by a bar in the feature's color. */
function FeatureNote({ chat }: { chat: AskPostHogChat }) {
    return (
        <div className="flex gap-3">
            <span className={`w-1 shrink-0 rounded-full ${colorFill[chat.color]}`} />
            <div className="flex flex-col items-start gap-1">
                <span className={`flex items-center gap-1.5 font-semibold ${colorText[chat.color]}`}>
                    <span className="inline-flex [&_svg]:size-4">{chat.icon}</span>
                    <span className="first-letter:uppercase">{featureName(chat)}</span>
                </span>
                <p className="m-0 font-medium">{chat.explanation}</p>
            </div>
        </div>
    )
}

/** Messages in a chat: the example answer, then any follow-ups, then chips for the sub-features not yet asked. */
function Thread({
    chat,
    asked,
    onAsk,
    children,
}: {
    chat: AskPostHogChat
    asked: string[]
    onAsk?: (title: string) => void
    /** Typed follow-ups. Once there are any, the chips are hidden. */
    children?: React.ReactNode
}) {
    const subFeatures = chat.feature?.features ?? []
    const remaining = children ? [] : subFeatures.filter(({ title }) => !asked.includes(title))
    return (
        <div className="flex flex-col gap-4 p-4 @2xl:px-6 @2xl:pt-6">
            <p className={USER_BUBBLE}>{chat.prompt}</p>
            <AssistantName />
            <div className="flex flex-col items-start gap-3 text-sm">
                <p className="m-0">{chat.answer}</p>
                <div className="w-full overflow-hidden rounded-md border border-primary bg-primary">
                    <div className="p-4">{chat.visual}</div>
                </div>
                <FeatureNote chat={chat} />
                {subFeatures.length === 0 && <DocsLink chat={chat} />}
            </div>
            {asked.map((title, index) => (
                <React.Fragment key={title}>
                    <p className={USER_BUBBLE}>{chat.followUps?.[title]?.question ?? followUpPrompt(title)}</p>
                    <AssistantName />
                    <div className="flex flex-col items-start gap-3 text-sm">
                        <p className="m-0">
                            {chat.followUps?.[title]?.answer ??
                                asSentence(subFeatures.find((subFeature) => subFeature.title === title)?.description)}
                        </p>
                        {remaining.length === 0 && index === asked.length - 1 && (
                            <p className="m-0 mt-1 text-secondary text-sm">
                                Want to learn more?{' '}
                                <Link
                                    external
                                    to="https://app.posthog.com/signup"
                                    state={{ newWindow: true, initialTab: 'signup' }}
                                    className="font-semibold text-red dark:text-yellow"
                                >
                                    Sign up
                                </Link>
                            </p>
                        )}
                    </div>
                </React.Fragment>
            ))}
            {remaining.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 text-xs text-secondary">Ask about</span>
                    {remaining.map(({ title }) => (
                        <button
                            key={title}
                            type="button"
                            onClick={() => onAsk?.(title)}
                            className="rounded-full border border-primary bg-primary px-2.5 py-1 text-xs first-letter:uppercase hover:bg-[rgb(var(--text-primary)/0.04)]"
                        >
                            {title}
                        </button>
                    ))}
                </div>
            )}
            {children}
        </div>
    )
}

/** Answers that have finished streaming in, so they show in full when the visitor comes back to their chat. */
const streamed = new WeakSet<ChatMessage>()
const STREAM_TICK_MS = 20
/** Ticks for the longest answer, so a long answer streams no slower than a short one. */
const STREAM_MAX_TICKS = 75

/** Inkeep sends the whole answer at once, so the answer shows a few words at a time, as if it were streaming. */
function StreamedAnswer({ message }: { message: ChatMessage }) {
    const tokens = message.content.split(/(\s+)/)
    const [shown, setShown] = useState(() =>
        streamed.has(message) || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? tokens.length : 0
    )
    const done = shown >= tokens.length

    useEffect(() => {
        if (done) {
            streamed.add(message)
            return
        }
        const step = Math.max(2, Math.ceil(tokens.length / STREAM_MAX_TICKS))
        const timer = setTimeout(() => setShown((count) => count + step), STREAM_TICK_MS)
        return () => clearTimeout(timer)
    }, [shown])

    return (
        // Screen readers hear the answer once, when it is complete, not one word at a time.
        <div aria-hidden={!done}>
            <Markdown className={ANSWER_MARKDOWN} components={answerComponents}>
                {tokens.slice(0, shown).join('')}
            </Markdown>
        </div>
    )
}

/** The visitor's questions and Inkeep's answers. */
function Messages({ messages, loading, error }: { messages: ChatMessage[]; loading: boolean; error?: string }) {
    return (
        <>
            {messages.map((message, index) =>
                message.role === 'user' ? (
                    <p key={index} className={USER_BUBBLE}>
                        {message.content}
                    </p>
                ) : (
                    <React.Fragment key={index}>
                        <AssistantName />
                        <StreamedAnswer message={message} />
                    </React.Fragment>
                )
            )}
            {loading && <p className="m-0 text-sm text-secondary motion-safe:animate-pulse">Thinking…</p>}
            {error && <p className="m-0 text-sm text-secondary">{error}</p>}
        </>
    )
}

export default function AskPostHog({ intro, chats }: AskPostHogProps): JSX.Element | null {
    const { name } = useCurrentProduct() ?? {}
    const [activeIndex, setActiveIndex] = useState(0)
    /** Sub-feature titles picked from the follow-up chips, in order. */
    const [asked, setAsked] = useState<string[]>([])
    /** Typed messages per chat, keyed `example-{index}`, or `user-{id}` for the visitor's own chats. Kept for this visit only. */
    const [conversations, setConversations] = useState<Record<string, ChatMessage[]>>({})
    /** The visitor's chat that opens when `activeIndex` is `NEW_CHAT`. */
    const [userChatId, setUserChatId] = useState(0)
    const [draft, setDraft] = useState('')
    /** Chats waiting for an answer. Each chat can wait on its own while the visitor switches to another. */
    const [pendingChats, setPendingChats] = useState<string[]>([])
    const [failedChats, setFailedChats] = useState<string[]>([])
    /** Chats the visitor has seen since their last activity. The first example opens on load. */
    const [readChats, setReadChats] = useState<string[]>(['example-0'])
    const threadRef = useRef<HTMLDivElement>(null)
    const inputRef = useRef<HTMLInputElement>(null)
    const active = chats[activeIndex]
    const openChat = active ? `example-${activeIndex}` : `user-${userChatId}`
    const messages = conversations[openChat] ?? []
    const chatFull = messages.length >= MAX_MESSAGES - 1
    const openPending = pendingChats.includes(openChat)
    const openError = failedChats.includes(openChat) ? "Couldn't get an answer. Try again." : undefined
    const showStarter = !active && messages.length === 0
    /** The visitor's chats with at least one question, newest first. */
    const userChats = Object.keys(conversations)
        .filter((key) => key.startsWith('user-') && conversations[key].length > 0)
        .map((key) => Number(key.slice('user-'.length)))
        .sort((a, b) => b - a)

    useEffect(() => {
        const thread = threadRef.current
        if (!thread) return
        const toBottom = asked.length > 0 || messages.length > 0
        thread.scrollTo({ top: toBottom ? thread.scrollHeight : 0, behavior: toBottom ? 'smooth' : 'auto' })
    }, [activeIndex, userChatId, asked.length, messages.length, openPending])

    useEffect(() => {
        if (!active) inputRef.current?.focus({ preventScroll: true })
    }, [activeIndex, userChatId])

    const openChatRef = useRef(openChat)
    openChatRef.current = openChat
    useEffect(() => {
        setReadChats((read) => (read.includes(openChat) ? read : [...read, openChat]))
    }, [openChat])

    /** An answer or error landed in `key`. It stays read only if the visitor is looking at it. */
    const markActivity = (key: string) => {
        if (key !== openChatRef.current) setReadChats((read) => read.filter((chat) => chat !== key))
    }

    if (!chats.length) return null

    const selectChat = (index: number) => {
        setActiveIndex(index)
        setAsked([])
    }

    const openUserChat = (id: number) => {
        selectChat(NEW_CHAT)
        setUserChatId(id)
    }

    /** Opens an empty new chat. The visitor's other chats stay in the list. */
    const startNewChat = () => {
        const currentIsEmpty = !conversations[`user-${userChatId}`]?.length
        openUserChat(currentIsEmpty ? userChatId : Math.max(userChatId, ...userChats) + 1)
    }

    const setChat = (key: string, thread: ChatMessage[]) => setConversations((all) => ({ ...all, [key]: thread }))

    const ask = async (event: React.FormEvent) => {
        event.preventDefault()
        const question = draft.trim()
        if (!question || openPending || chatFull) return
        const key = openChat
        const thread: ChatMessage[] = [...messages, { role: 'user', content: question }]
        const example = active && `Question: ${active.prompt} Answer: ${active.answer} ${active.explanation}`
        setChat(key, thread)
        setDraft('')
        setFailedChats((failed) => failed.filter((chat) => chat !== key))
        setPendingChats((pending) => [...pending, key])
        try {
            const response = await fetch('/api/ask-posthog', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ messages: thread, example, product: name }),
            })
            if (!response.ok) throw new Error(`Ask PostHog returned ${response.status}`)
            const { answer } = await response.json()
            setChat(key, [...thread, { role: 'assistant', content: answer }])
            markActivity(key)
        } catch (error) {
            console.error(error)
            setFailedChats((failed) => [...failed, key])
            markActivity(key)
        } finally {
            setPendingChats((pending) => pending.filter((chat) => chat !== key))
        }
    }

    return (
        <div className={PRODUCT_PANEL}>
            <SectionHeading className="[&>p]:max-w-none" lede={intro}>
                <span className="flex flex-wrap items-center gap-x-2">
                    Ask
                    <span className="inline-flex shrink-0 [&_svg]:!h-auto [&_svg]:!w-[1.3em]">
                        <Logo layout="logomark" />
                    </span>
                    PostHog anything
                </span>
            </SectionHeading>

            <div className="overflow-hidden rounded-md border border-primary bg-[rgb(var(--text-primary)/0.03)]">
                <div className="flex items-center gap-1 border-b border-primary py-1 pl-1 pr-2 @2xl:hidden">
                    <ScrollArea.Root className="min-w-0 flex-1">
                        <ScrollArea.Viewport edgeFades aria-label="Chats" className="overscroll-auto">
                            <ScrollArea.Content className="flex w-max gap-1.5 p-1">
                                {userChats.map((id) => (
                                    <button
                                        key={id}
                                        type="button"
                                        aria-pressed={!active && userChatId === id}
                                        onClick={() => openUserChat(id)}
                                        className="flex max-w-48 shrink-0 items-center gap-1.5 rounded-full border border-primary bg-primary px-2.5 py-1 text-xs aria-pressed:border-[rgb(var(--text-primary)/0.5)] aria-pressed:font-semibold"
                                    >
                                        <StatusDot read={readChats.includes(`user-${id}`)} />
                                        <span className="truncate">{conversations[`user-${id}`][0].content}</span>
                                    </button>
                                ))}
                                {chats.map((chat, index) => (
                                    <button
                                        key={chat.prompt}
                                        type="button"
                                        aria-pressed={index === activeIndex}
                                        onClick={() => selectChat(index)}
                                        className={`flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold aria-pressed:ring-1 aria-pressed:ring-current ${
                                            colorEmphasis[chat.color]
                                        }`}
                                    >
                                        <span className="inline-flex [&_svg]:size-3">{chat.icon}</span>
                                        <span className="first-letter:uppercase">{featureName(chat)}</span>
                                    </button>
                                ))}
                            </ScrollArea.Content>
                        </ScrollArea.Viewport>
                    </ScrollArea.Root>
                    <button
                        type="button"
                        aria-label="New chat"
                        onClick={startNewChat}
                        className="inline-flex size-8 shrink-0 items-center justify-center rounded border border-primary bg-primary hover:bg-[rgb(var(--text-primary)/0.04)] [&_svg]:size-4"
                    >
                        <IconPlus />
                    </button>
                </div>
                <div className="grid @2xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
                    <div className="hidden border-primary @2xl:block @2xl:border-r">
                        <div className="flex items-center gap-2 border-b border-primary py-3 pl-4 pr-2.5 text-sm font-semibold">
                            <IconChat className="size-4" />
                            Chats
                            <Tooltip.Root>
                                <Tooltip.Trigger
                                    render={
                                        <button
                                            type="button"
                                            aria-label="New chat"
                                            onClick={startNewChat}
                                            className="-my-1 ml-auto inline-flex size-7 items-center justify-center rounded hover:bg-[rgb(var(--text-primary)/0.04)] [&_svg]:size-4"
                                        />
                                    }
                                >
                                    <IconPlus />
                                </Tooltip.Trigger>
                                <Tooltip.Popup>New chat</Tooltip.Popup>
                            </Tooltip.Root>
                        </div>
                        <div className="p-2">
                            <div className="flex items-center gap-1 px-2 py-1.5 text-xs font-semibold uppercase text-muted">
                                Recent
                            </div>
                            <ul className="m-0 list-none space-y-0.5 p-0">
                                {userChats.map((id) => (
                                    <li key={id}>
                                        <button
                                            type="button"
                                            aria-pressed={!active && userChatId === id}
                                            onClick={() => openUserChat(id)}
                                            className="flex w-full items-start rounded px-2 py-2 text-left hover:bg-[rgb(var(--text-primary)/0.04)] aria-pressed:bg-[rgb(var(--text-primary)/0.08)]"
                                        >
                                            <span className="flex min-w-0 flex-1 items-center gap-1.5">
                                                <StatusDot read={readChats.includes(`user-${id}`)} />
                                                <span className="truncate text-sm leading-5">
                                                    {conversations[`user-${id}`][0].content}
                                                </span>
                                            </span>
                                        </button>
                                    </li>
                                ))}
                                {chats.map((chat, index) => (
                                    <li key={chat.prompt}>
                                        <button
                                            type="button"
                                            aria-pressed={index === activeIndex}
                                            onClick={() => selectChat(index)}
                                            className="flex w-full items-start rounded px-2 py-2 text-left hover:bg-[rgb(var(--text-primary)/0.04)] aria-pressed:bg-[rgb(var(--text-primary)/0.08)]"
                                        >
                                            <span className="flex min-w-0 flex-1 flex-col items-start">
                                                <span className="mb-1 flex max-w-full items-center gap-1.5">
                                                    <StatusDot read={readChats.includes(`example-${index}`)} />
                                                    <span
                                                        className={`inline-flex h-[18px] min-w-0 items-center gap-1 rounded-sm px-1.5 text-[11px] font-bold leading-4 tracking-wide ${
                                                            colorEmphasis[chat.color]
                                                        }`}
                                                    >
                                                        <span className="inline-flex shrink-0 [&_svg]:size-3">
                                                            {chat.icon}
                                                        </span>
                                                        <span className="truncate first-letter:uppercase">
                                                            {featureName(chat)}
                                                        </span>
                                                    </span>
                                                </span>
                                                <span className="max-w-full truncate text-sm leading-5">
                                                    {chat.prompt}
                                                </span>
                                            </span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    <div className="flex min-w-0 flex-col bg-primary">
                        <div className="relative flex-1">
                            <div aria-hidden className="invisible">
                                <Thread chat={chats[0]} asked={[]} />
                            </div>
                            {showStarter ? (
                                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 overflow-y-auto p-4 text-center @2xl:p-6">
                                    <span className="inline-flex [&_svg]:!h-auto [&_svg]:!w-10">
                                        <Logo layout="logomark" />
                                    </span>
                                    <div>
                                        <h3 className="m-0 text-2xl font-bold leading-tight">
                                            Ask us anything
                                            {name && (
                                                <>
                                                    {' '}
                                                    about <Emphasis color="blue">{name}</Emphasis>
                                                </>
                                            )}
                                        </h3>
                                        <p className="m-0 mt-1 text-balance text-sm text-secondary">
                                            Answers come from the PostHog docs.
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <ScrollArea.Root className="!absolute inset-0">
                                    <ScrollArea.Viewport ref={threadRef} edgeFades className="overscroll-auto">
                                        <ScrollArea.Content aria-live="polite">
                                            {active ? (
                                                <Thread
                                                    chat={active}
                                                    asked={asked}
                                                    onAsk={(title) => setAsked([...asked, title])}
                                                >
                                                    {messages.length > 0 && (
                                                        <Messages
                                                            messages={messages}
                                                            loading={openPending}
                                                            error={openError}
                                                        />
                                                    )}
                                                </Thread>
                                            ) : (
                                                <div className="flex flex-col gap-4 p-4 @2xl:px-6 @2xl:pt-6">
                                                    <Messages
                                                        messages={messages}
                                                        loading={openPending}
                                                        error={openError}
                                                    />
                                                </div>
                                            )}
                                        </ScrollArea.Content>
                                    </ScrollArea.Viewport>
                                    <ScrollArea.Scrollbar orientation="vertical">
                                        <ScrollArea.Thumb />
                                    </ScrollArea.Scrollbar>
                                </ScrollArea.Root>
                            )}
                        </div>
                        <div className="shrink-0 px-4 pb-4 pt-2 @2xl:px-6 @2xl:pb-6">
                            {active ? (
                                <button
                                    type="button"
                                    onClick={startNewChat}
                                    className="flex w-full items-center gap-2 rounded-md border border-primary bg-primary px-3 py-1.5 text-left text-sm text-muted hover:border-[rgb(var(--text-primary)/0.4)]"
                                >
                                    <span className="flex-1 py-1">Ask your own question…</span>
                                    <IconPlus className="size-5" />
                                </button>
                            ) : (
                                <form
                                    onSubmit={ask}
                                    className="flex items-center gap-2 rounded-md border border-primary bg-primary px-3 py-1.5 text-sm focus-within:border-blue focus-within:ring-1 focus-within:ring-blue"
                                >
                                    <input
                                        ref={inputRef}
                                        value={draft}
                                        onChange={(event) => setDraft(event.target.value)}
                                        maxLength={MAX_QUESTION_CHARS}
                                        disabled={chatFull}
                                        placeholder={chatFull ? 'This chat is full' : 'Ask your own question…'}
                                        aria-label="Ask PostHog AI a question"
                                        className="min-w-0 flex-1 border-0 bg-transparent p-0 py-1 text-sm text-primary outline-none placeholder:text-muted focus:ring-0"
                                    />
                                    <button
                                        type="submit"
                                        disabled={!draft.trim() || openPending || chatFull}
                                        aria-label="Send"
                                        className="text-muted enabled:text-primary"
                                    >
                                        <IconSend className="size-5" />
                                    </button>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
