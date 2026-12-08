import React from 'react'
import Tab from 'components/Tab'
import Link from 'components/Link'
import { SingleCodeBlock } from 'components/CodeBlock'
import Audience from 'components/Docs/Audience'
import { AGENT_PROMPT } from 'components/CLIPage/install'
import type { FlagCommand } from 'components/WizardCommand'

/** Runs hog's setup once, without installing hog. */
export const HOG_SETUP_COMMAND = 'npx hog setup'

/**
 * The agent prompt. With a product, it names the product, e.g. "Set up PostHog with error tracking:
 * https://posthog.com/install.sh", so the agent sets up that product too.
 */
export const agentPrompt = (product?: string): string =>
    product ? AGENT_PROMPT.replace(' https://', ` ${product}: https://`) : AGENT_PROMPT

type InstallPostHogProps = {
    /** Names the project in the copy, e.g. "React". */
    framework?: string
    /** The "Manual" tab. Leave it out where the page has its own manual options, such as other tabs. */
    manual?: React.ReactNode
    /**
     * The product rollout of the page's wizard command. Its subcommand names the product in the prompt, e.g.
     * `error-tracking` becomes "error tracking". The Wizard tab does not change.
     */
    flagCommand?: FlagCommand
}

/**
 * How to install PostHog in an app. People get tabs: the agent prompt, then `npx hog setup`, then the manual steps.
 * Agents (the page's Markdown export) get the agent prompt only.
 */
export default function InstallPostHog({ framework, manual, flagCommand }: InstallPostHogProps): JSX.Element {
    const project = framework ? `your ${framework} project` : 'your project'
    const prompt = agentPrompt(flagCommand?.command.replace(/-/g, ' '))
    return (
        <Audience>
            <Audience.Humans>
                <div className="not-prose">
                    <Tab.Group>
                        <Tab.List>
                            <Tab>Prompt</Tab>
                            <Tab>Wizard</Tab>
                            {manual && <Tab>Manual</Tab>}
                        </Tab.List>
                        <Tab.Panels>
                            <Tab.Panel>
                                <p className="m-0 mb-2 text-[15px]">
                                    Paste this prompt into Claude Code, Codex, Cursor, or another coding agent. The
                                    agent installs <Link to="/cli">hog</Link> and sets up PostHog in {project}.
                                </p>
                                <SingleCodeBlock language="text" label="Prompt" showAskAI={false}>
                                    {prompt}
                                </SingleCodeBlock>
                            </Tab.Panel>
                            <Tab.Panel>
                                <p className="m-0 mb-2 text-[15px]">
                                    Run this command in the directory of {project}. It takes the folder from nothing to
                                    PostHog installed and events arriving, one step at a time.
                                </p>
                                <SingleCodeBlock language="bash" label="Terminal" showAskAI={false}>
                                    {HOG_SETUP_COMMAND}
                                </SingleCodeBlock>
                            </Tab.Panel>
                            {manual && (
                                <Tab.Panel>
                                    {typeof manual === 'string' ? <p className="m-0 text-[15px]">{manual}</p> : manual}
                                </Tab.Panel>
                            )}
                        </Tab.Panels>
                    </Tab.Group>
                </div>
            </Audience.Humans>
            <Audience.Agents>
                <p>{prompt}</p>
            </Audience.Agents>
        </Audience>
    )
}
