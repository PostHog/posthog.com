import React from 'react'
import { IconTerminal } from '@posthog/icons'
import { SingleCodeBlock } from 'components/CodeBlock'
import Link from 'components/Link'
import WizardCommand from 'components/WizardCommand'
import useProduct from 'hooks/useProduct'
import { learnTrackingVolume } from '../../constants/pocketGuides'
import usePostHog from 'hooks/usePostHog'
import AgentTeachingActions from './AgentTeachingActions'
import LearnPage from './LearnPage'
import { learnPrompts, type LearnPromptSet } from './learnPrompts'

interface AgentPromptsPageProps extends LearnPromptSet {
    /** Product-specific sections after the prompts, such as the product's MCP tools. */
    children?: React.ReactNode
}

/** A Learn hub page of copyable teaching prompts for a coding agent connected to the PostHog MCP server. */
export default function AgentPromptsPage({
    productHandle,
    productName,
    docsSlug,
    focus,
    chapterPrompts,
    examplePrompts,
    askFirst,
    wizard,
    children,
}: AgentPromptsPageProps): JSX.Element {
    const posthog = usePostHog()
    const volume = learnTrackingVolume(useProduct({ handle: productHandle }) as any)
    const prompts = learnPrompts({
        productHandle,
        productName,
        docsSlug,
        focus,
        chapterPrompts,
        examplePrompts,
        askFirst,
    })

    return (
        <LearnPage
            productHandle={productHandle}
            title={`Learn ${productName} with your agent – PostHog`}
            description={`Use your coding agent to learn PostHog ${productName} with examples from your own product and data.`}
        >
            <div className="not-prose flex min-w-0 flex-col gap-6">
                <div>
                    <div className="mb-3 flex items-center gap-3">
                        <IconTerminal className="size-6 shrink-0 text-purple" />
                        <h1 className="m-0 text-2xl font-bold">Learn {productName} with your agent</h1>
                    </div>
                    <h2 className="mt-0 mb-4 text-base font-medium text-secondary">
                        Learn with examples from your own product and data.
                    </h2>
                    <p className="m-0 leading-relaxed">
                        Start with a learning path for your product, or choose a topic below. Each prompt uses your code
                        and data to teach one concept at a time, with small exercises you can try.
                    </p>
                    <aside className="mt-6 leading-relaxed">
                        <p className="mt-0 mb-2">Before you start:</p>
                        <ul className="m-0 space-y-2 pl-5 marker:text-primary [&>li]:!list-disc">
                            <li>Open your product’s repository in your coding agent.</li>
                            <li>
                                Connect it to the{' '}
                                <Link
                                    to="/docs/model-context-protocol"
                                    state={{ newWindow: true }}
                                    className="text-primary underline"
                                >
                                    PostHog MCP server
                                </Link>{' '}
                                so it can read your event schema and query your project.
                            </li>
                            <li>
                                Not connected yet? Use the setup wizard:
                                <div className="mt-3">
                                    <WizardCommand command="mcp add" />
                                </div>
                            </li>
                        </ul>
                    </aside>
                </div>
                {prompts.map(({ title, prompt, label, resource }) => (
                    <section key={title} className="min-w-0 border-t border-primary pt-6">
                        <h2 className="mt-0 mb-4 text-xl font-semibold">{title}</h2>
                        <div className="min-w-0 [&_.code-block]:mt-0 [&_.code-block_pre]:max-h-72 [&_.code-block_pre]:overflow-y-auto [&_.code-block_pre]:[scrollbar-width:none] [&_.code-block_pre::-webkit-scrollbar]:hidden [&_.min-w-fit]:min-w-0 [&_.whitespace-pre]:whitespace-pre-wrap [&_.whitespace-pre]:break-words">
                            <SingleCodeBlock
                                language="text"
                                label={label}
                                showLabel
                                showCopy
                                showLineNumbers={false}
                                showAskAI={false}
                                // Records the copy, not the prompt text.
                                onCopy={() =>
                                    posthog?.capture('learn_prompt_copied', { volume, resource, prompt_title: title })
                                }
                            >
                                {prompt}
                            </SingleCodeBlock>
                        </div>
                        <AgentTeachingActions prompt={prompt} volume={volume} resource={resource} promptTitle={title} />
                    </section>
                ))}
                {wizard && (
                    <section className="min-w-0 border-t border-primary pt-6">
                        <h2 className="mt-0 mb-2 text-xl font-semibold">{wizard.title}</h2>
                        <p className="mt-0 mb-4 leading-relaxed">{wizard.text}</p>
                        <WizardCommand command={wizard.command} />
                    </section>
                )}
                {children}
            </div>
        </LearnPage>
    )
}
