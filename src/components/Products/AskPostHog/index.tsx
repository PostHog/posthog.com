import React, { useState } from 'react'
import { Logo } from '@posthog/brand/logo'
import { IconChat, IconChevronDown, IconWrench } from '@posthog/icons'
import Link from 'components/Link'
import { Select as BaseSelect } from '@base-ui/react/select'
import { Select } from 'components/UI/Select'
import { Tooltip } from 'components/UI/Tooltip'
import { colorText } from 'components/UI/colors'
import type { ColorName } from 'components/UI/colors'
import { SECTION_H2 } from 'components/Products/ReaderViewProduct/helpers'

export interface AskPostHogChat {
    /** Word after "Ask PostHog about", e.g. `funnels`. */
    topic: string
    color: ColorName
    prompt: string
    /** PostHog AI tool shown as the tool call, e.g. `query-funnel`. */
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
                PostHog about
                <Select.Root value={String(activeIndex)} onValueChange={(value) => selectChat(Number(value))}>
                    {/* Base UI trigger: the site's `Select.Trigger` is styled as a form field. */}
                    <BaseSelect.Trigger
                        aria-label="Topic"
                        className={`inline-flex items-center gap-1 rounded underline decoration-dashed decoration-2 underline-offset-[6px] outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--text-primary)/0.3)] ${
                            colorText[active.color]
                        }`}
                    >
                        {active.topic}
                        <IconChevronDown className="size-6" />
                    </BaseSelect.Trigger>
                    <Select.Popup alignItemWithTrigger={false} align="start">
                        {chats.map((chat, index) => (
                            <Select.Item key={chat.prompt} value={String(index)}>
                                {chat.topic}
                            </Select.Item>
                        ))}
                    </Select.Popup>
                </Select.Root>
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
                                {chats.map((chat, index) => {
                                    const read = readIndexes.includes(index)
                                    const status = read ? 'Completed' : 'Unread'
                                    return (
                                        <li key={chat.prompt}>
                                            <button
                                                type="button"
                                                aria-pressed={index === activeIndex}
                                                onClick={() => selectChat(index)}
                                                className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-sm text-secondary hover:bg-[rgb(var(--text-primary)/0.04)] aria-pressed:bg-[rgb(var(--text-primary)/0.08)] aria-pressed:font-semibold aria-pressed:text-primary"
                                            >
                                                <Tooltip.Root>
                                                    <Tooltip.Trigger
                                                        render={
                                                            <span
                                                                className={`size-2.5 shrink-0 rounded-full ${
                                                                    read ? 'border border-current opacity-60' : 'bg-red'
                                                                }`}
                                                            />
                                                        }
                                                    >
                                                        <span className="sr-only">{status}</span>
                                                    </Tooltip.Trigger>
                                                    <Tooltip.Popup>{status}</Tooltip.Popup>
                                                </Tooltip.Root>
                                                <span className="min-w-0 flex-1 truncate">{chat.prompt}</span>
                                            </button>
                                        </li>
                                    )
                                })}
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
                            <span className="flex items-center gap-1.5 text-xs text-muted">
                                <IconWrench className="size-3.5" />
                                Call {active.tool}
                            </span>
                            <p className="m-0">{active.answer}</p>
                            <div className="w-full overflow-hidden rounded-md border border-primary bg-primary">
                                <div className="p-4">{active.visual}</div>
                            </div>
                            <p className="m-0 text-secondary">{active.explanation}</p>
                            <Link
                                to={active.docsUrl}
                                state={{ newWindow: true }}
                                className="font-semibold text-red dark:text-yellow"
                            >
                                Read the docs →
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
