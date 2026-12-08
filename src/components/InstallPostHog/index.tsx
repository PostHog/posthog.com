import React from 'react'
import Tab from 'components/Tab'
import Link from 'components/Link'
import { SingleCodeBlock } from 'components/CodeBlock'
import Audience from 'components/Docs/Audience'
import { AGENT_PROMPT } from 'components/CLIPage/install'
import type { FlagCommand } from 'components/WizardCommand'
import { HOG_WIZARD_COMMAND } from 'components/PlatformInstall/buildCommand'

/** Runs hog's wizard once, without installing hog. People get the wizard. Agents get the prompt, which runs `hog setup`. */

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
 * How to install PostHog in an app. People get the agent prompt, then `npx hog wizard`, then the manual steps: as tabs
 * with `manual`, or as two blocks in order without it.
 * Agents (the page's Markdown export) get the agent prompt only.
 */
export default function InstallPostHog({ framework, manual, flagCommand }: InstallPostHogProps): JSX.Element {
    const project = framework ? `your ${framework} project` : 'your project'
    const prompt = agentPrompt(flagCommand?.command.replace(/-/g, ' '))
    // The labels say what to do, so the blocks need no paragraph above them.
    const promptBlock = (
        <SingleCodeBlock language="text" label="Paste into Claude Code, Codex, or Cursor" showAskAI={false}>
            {prompt}
        </SingleCodeBlock>
    )
    const wizardBlock = (lead: string) => (
        <SingleCodeBlock
            language="bash"
            label={
                <>
                    {lead} <Link to="/cli">hog</Link>&apos;s wizard in the directory of {project}
                </>
            }
            showAskAI={false}
        >
            {HOG_WIZARD_COMMAND}
        </SingleCodeBlock>
    )
    return (
        <Audience>
            <Audience.Humans>
                <div className="not-prose">
                    {manual ? (
                        <Tab.Group>
                            <Tab.List>
                                <Tab>Prompt</Tab>
                                <Tab>Wizard</Tab>
                                <Tab>Manual</Tab>
                            </Tab.List>
                            <Tab.Panels>
                                <Tab.Panel>{promptBlock}</Tab.Panel>
                                <Tab.Panel>{wizardBlock('Run')}</Tab.Panel>
                                <Tab.Panel>
                                    {typeof manual === 'string' ? <p className="m-0 text-[15px]">{manual}</p> : manual}
                                </Tab.Panel>
                            </Tab.Panels>
                        </Tab.Group>
                    ) : (
                        // Without a manual option, such as inside the getting-started tabs, two blocks in order.
                        <>
                            {promptBlock}
                            {wizardBlock('Or run')}
                        </>
                    )}
                </div>
            </Audience.Humans>
            <Audience.Agents>
                <p>{prompt}</p>
            </Audience.Agents>
        </Audience>
    )
}
