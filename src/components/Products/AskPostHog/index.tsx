import React, { useState } from 'react'
import { Logo } from '@posthog/brand/logo'
import { IconChat, IconChevronDown, IconSend } from '@posthog/icons'
import Link from 'components/Link'
import { Tooltip } from 'components/UI/Tooltip'
import { colorEmphasis } from 'components/UI/colors'
import type { ColorName } from 'components/UI/colors'
import { SECTION_H2 } from 'components/Products/ReaderViewProduct/helpers'

export interface AskPostHogChat {
    /** Name shown when there's no `feature`, e.g. `correlation`. */
    topic: string
    icon: React.ReactNode
    /** Entry from the product's `features` data, e.g. `features.funnels`. Fills the tool call details. */
    feature?: { title: string; headline?: string; features?: { title: string }[] }
    color: ColorName
    prompt: string
    /** PostHog AI tool shown in the tool call, e.g. `query-funnel`. */
    tool: string
    answer: string
    explanation: string
    docsUrl: string
    /** Small chart for the answer, e.g. `<FunnelChart />`. */
    visual: React.ReactNode
}

interface AskPostHogProps {
    /** Sentence at the top of the card. */
    intro: string
    chats: AskPostHogChat[]
}

const featureName = (chat: AskPostHogChat) => chat.feature?.title ?? chat.topic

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

function ToolCall({ chat }: { chat: AskPostHogChat }) {
    const [open, setOpen] = useState(false)
    const chip = `flex items-center gap-1.5 rounded px-2 py-1 text-xs font-semibold ${colorEmphasis[chat.color]}`
    const label = (
        <>
            <span className="[&_svg]:size-3.5">{chat.icon}</span>
            <span className="first-letter:uppercase">{featureName(chat)}</span>
            <span className="font-normal opacity-70">· {chat.tool}</span>
        </>
    )
    if (!chat.feature) return <span className={`w-fit ${chip}`}>{label}</span>
    return (
        <div className="w-full">
            <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={chip}>
                {label}
                <IconChevronDown className={`size-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>
            {open && (
                <div className="mt-2 flex flex-col items-start gap-2 border-l-2 border-primary py-1 pl-3 text-xs">
                    {chat.feature?.headline && <span className="text-secondary">{chat.feature.headline}</span>}
                    {chat.feature?.features && (
                        <span className="flex flex-wrap gap-1">
                            {chat.feature.features.map(({ title }) => (
                                <span
                                    key={title}
                                    className="inline-flex items-center rounded bg-[rgb(var(--text-primary)/0.06)] px-1.5 py-0.5 text-secondary"
                                >
                                    {title}
                                </span>
                            ))}
                        </span>
                    )}
                </div>
            )}
        </div>
    )
}

export default function AskPostHog({ intro, chats }: AskPostHogProps): JSX.Element | null {
    const [activeIndex, setActiveIndex] = useState(0)
    const [readIndexes, setReadIndexes] = useState<number[]>([0])
    const active = chats[activeIndex]
    if (!active) return null

    const selectChat = (index: number) => {
        setActiveIndex(index)
        setReadIndexes((read) => (read.includes(index) ? read : [...read, index]))
    }

    return (
        <div className="@container rounded-md bg-primary p-4 shadow-[0_-8px_20px_-10px_rgb(0_0_0/0.25),0_25px_50px_-12px_rgb(0_0_0/0.25)] @2xl:p-6">
            <h2 className={`${SECTION_H2} flex flex-wrap items-center gap-x-2.5 gap-y-2`}>
                Ask
                <span className="mx-1 inline-flex size-12 -rotate-6 items-center justify-center rounded-xl bg-white shadow-xl [&_svg]:!h-auto [&_svg]:!w-8">
                    <Logo layout="logomark" />
                </span>
                PostHog anything
            </h2>
            <p className="m-0 mb-6 text-secondary">{intro}</p>

            <div className="overflow-hidden rounded-md border border-primary bg-[rgb(var(--text-primary)/0.03)]">
                <div className="grid @2xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
                    <div className="border-b border-primary @2xl:border-b-0 @2xl:border-r">
                        <div className="flex items-center gap-2 border-b border-primary px-4 py-3 text-sm font-semibold">
                            <IconChat className="size-4" />
                            Chats
                        </div>
                        <div className="p-2">
                            <div className="flex items-center gap-1 px-2 py-1.5 text-xs font-semibold uppercase text-muted">
                                Recent <IconChevronDown className="size-4" />
                            </div>
                            <ul className="m-0 list-none space-y-0.5 p-0">
                                {chats.map((chat, index) => (
                                    <li key={chat.prompt}>
                                        <button
                                            type="button"
                                            aria-pressed={index === activeIndex}
                                            onClick={() => selectChat(index)}
                                            className="flex w-full items-center gap-3 rounded px-2 py-2 text-left hover:bg-[rgb(var(--text-primary)/0.04)] aria-pressed:bg-[rgb(var(--text-primary)/0.08)]"
                                        >
                                            <span
                                                className={`inline-flex size-8 shrink-0 items-center justify-center rounded [&_svg]:size-4 ${
                                                    colorEmphasis[chat.color]
                                                }`}
                                            >
                                                {chat.icon}
                                            </span>
                                            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                                                <span className="flex items-center gap-1.5 text-sm font-semibold">
                                                    <StatusDot read={readIndexes.includes(index)} />
                                                    <span className="first-letter:uppercase">{featureName(chat)}</span>
                                                </span>
                                                <span className="truncate text-xs text-secondary">{chat.prompt}</span>
                                            </span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    <div aria-live="polite" className="flex min-w-0 flex-col gap-4 p-4 @2xl:p-6">
                        <p className="m-0 ml-auto max-w-[85%] rounded-md bg-[rgb(var(--text-primary)/0.08)] px-3 py-2 text-sm">
                            {active.prompt}
                        </p>
                        <div className="flex items-center gap-2 text-sm font-semibold">
                            <span className="inline-flex size-6 items-center justify-center rounded-full border border-primary bg-white [&_svg]:!h-auto [&_svg]:!w-4">
                                <Logo layout="logomark" />
                            </span>
                            PostHog AI
                        </div>
                        <div className="flex flex-col items-start gap-3 pl-8 text-sm">
                            <ToolCall key={active.prompt} chat={active} />
                            <p className="m-0">{active.answer}</p>
                            <div className="w-full overflow-hidden rounded-md border border-primary bg-primary">
                                <div className="p-4">{active.visual}</div>
                            </div>
                            <p className="m-0 text-secondary">{active.explanation}</p>
                            <DocsLink chat={active} />
                        </div>
                        <div
                            aria-hidden
                            className="mt-2 flex items-center justify-between rounded-md border border-primary bg-primary px-3 py-2.5 text-sm text-muted"
                        >
                            Ask a follow-up…
                            <IconSend className="size-5" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
