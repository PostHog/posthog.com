import React, { useState } from 'react'
import HoggieImage from 'components/HoggieImage'
import Link from 'components/Link'
import { ToggleGroup } from 'components/RadixUI/ToggleGroup'
import { LabeledList, SECTION_H2 } from 'components/Products/ReaderViewProduct/helpers'
import type { SectionComponentProps } from 'components/Products/ReaderViewProduct/types'
import hedgehogNoir5Png from 'hoggies/noir-5.png'

const INTRO =
    'Ask your AI agent to author scanners, scan a session, or read what Replay Vision found – without leaving your editor. Works in any MCP client via the PostHog MCP: Grok Build, Claude Code, Codex, VS Code, and more.'

// Detective hedgehog surveilling a wall of monitors – sits where Session
// Replay's "AI prompts" section floats its hog.
const IMAGE = hedgehogNoir5Png

interface PromptGroup {
    title: string
    tools: string[]
    prompts: string[]
}

const promptGroups: PromptGroup[] = [
    {
        title: 'Create a scanner',
        tools: ['vision-scanners-draft', 'vision-scanners-create'],
        prompts: [
            'Draft a Replay Vision scanner that finds out where people get stuck in onboarding, then create it.',
            'Create a Replay Vision scanner that flags sessions where users get stuck on the /checkout page, narrow to enterprise customers, and start at 25% sampling. Estimate the cost first.',
            'Set up a summarizer scanner for my onboarding flow.',
            'Make a scanner that scores how frustrated users are on the /pricing page.',
        ],
    },
    {
        title: 'Size it before you commit',
        tools: ['vision-scanners-estimate', 'vision-quota-get'],
        prompts: [
            'Estimate how many observations that scanner would produce this month before creating it.',
            'How much Replay Vision quota do we have left this month?',
        ],
    },
    {
        title: 'Scan a session on demand',
        tools: ['vision-scanners-scan-session'],
        prompts: [
            "Scan session abc123 with the 'Dead-end pages' scanner and tell me what it found, including the reasoning.",
        ],
    },
    {
        title: 'Read observations',
        tools: ['vision-observations-list', 'vision-scanners-observations-list'],
        prompts: [
            'Find every Replay Vision observation for session abc123 and give me a one-line summary of each.',
            "List the last 20 observations from my 'Frustration score' scanner and summarize what's driving high scores.",
        ],
    },
    {
        title: 'Tune a scanner',
        tools: ['vision-scanners-list', 'vision-scanners-update'],
        prompts: [
            'List all my scanners and show me the config for the frustration one.',
            "Bump the 'Dead-end pages' scanner to 50% sampling.",
        ],
    },
]

const toolGroups: { job: string; tools: string[] }[] = [
    {
        job: 'Author scanners',
        tools: [
            'vision-scanners-draft',
            'vision-scanners-list',
            'vision-scanners-get',
            'vision-scanners-create',
            'vision-scanners-update',
            'vision-scanners-delete',
        ],
    },
    {
        job: 'Size before creating',
        tools: ['vision-scanners-estimate', 'vision-quota-get'],
    },
    {
        job: 'Scan on demand',
        tools: ['vision-scanners-scan-session', 'vision-requests-create', 'vision-requests-get'],
    },
    {
        job: 'Backfill past recordings',
        tools: ['vision-scanners-backfills-estimate', 'vision-scanners-backfills-create'],
    },
    {
        job: 'Read observations',
        tools: [
            'vision-observations-list',
            'vision-observations-get',
            'vision-observations-search',
            'vision-scanners-observations-list',
            'vision-scanners-observations-get',
        ],
    },
    {
        job: 'Get alerted',
        tools: ['vision-alerts-create', 'vision-alerts-list', 'vision-alerts-update'],
    },
]

const AIPromptsSection = ({ id }: SectionComponentProps) => {
    const [tab, setTab] = useState<'prompts' | 'tools'>('prompts')

    return (
        <section id={id} className="scroll-mt-20 not-prose">
            <h2 className={SECTION_H2}>AI prompts</h2>
            <p className="text-base text-secondary mb-4">{INTRO}</p>
            <ToggleGroup
                title="View"
                hideTitle
                value={tab}
                onValueChange={(value) => {
                    if (value === 'prompts' || value === 'tools') setTab(value)
                }}
                options={[
                    { label: 'Example prompts', value: 'prompts', default: true },
                    { label: 'MCP tools', value: 'tools' },
                ]}
                className="mb-4 max-w-sm"
            />
            <div className="@container bg-primary rounded shadow-2xl p-4 @2xl/reader-content:p-8 @4xl/reader-content:p-10">
                <div className="flex-1 min-w-0 w-full">
                    {tab === 'prompts' && (
                        <>
                            <aside className="w-48 mx-auto mb-4 @lg:ml-4 @lg:mr-0 @lg:float-right @lg:w-32 @xl:w-48 @2xl:w-80 @6xl:w-96 @xl:ml-8 transition-all">
                                <HoggieImage
                                    src={IMAGE}
                                    alt="Replay Vision watching your sessions"
                                    crop={[44, 192, 912, 616]}
                                    className="w-full"
                                />
                            </aside>
                            <div className="space-y-6">
                                {promptGroups.map((g) => (
                                    <div key={g.title}>
                                        <h3 className="text-base mb-3 flex flex-wrap items-baseline gap-x-2 border-b border-primary pb-1">
                                            <span>{g.title}</span>
                                            <span className="text-xs font-mono font-normal text-secondary">
                                                {g.tools.join(' · ')}
                                            </span>
                                        </h3>
                                        <ul className="list-none pl-0 m-0 space-y-1 text-sm text-secondary italic leading-relaxed">
                                            {g.prompts.map((p) => (
                                                <li key={p}>&ldquo;{p}&rdquo;</li>
                                            ))}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}

                    {tab === 'tools' && (
                        <>
                            <p className="text-sm text-secondary mb-4">
                                All Replay Vision MCP tools are prefixed{' '}
                                <code className="font-mono text-[13px]">vision-</code>. These are the main ones. See{' '}
                                <Link to="/docs/replay-vision/mcp" className="underline">
                                    Replay Vision MCP
                                </Link>{' '}
                                for the full list.
                            </p>
                            <div className="@container">
                                <LabeledList
                                    items={toolGroups.map((g) => ({
                                        label: g.job,
                                        description: (
                                            <span className="font-mono text-[13px]">{g.tools.join(' · ')}</span>
                                        ),
                                    }))}
                                />
                            </div>
                        </>
                    )}
                </div>
            </div>
        </section>
    )
}

export default AIPromptsSection
