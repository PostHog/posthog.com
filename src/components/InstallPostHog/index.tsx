import React from 'react'
import Tab from 'components/Tab'
import Link from 'components/Link'
import { SingleCodeBlock } from 'components/CodeBlock'
import Audience from 'components/Docs/Audience'
import { AGENT_PROMPT } from 'components/CLIPage/install'
import AgentInstallSteps from './AgentInstallSteps'

// `@latest`, because the Wizard runs only on the latest hog and a bare `npx hog` can reuse an older cached copy.
export const HOG_WIZARD_COMMAND = 'npx hog@latest wizard'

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
    /** A hog product ID, such as `error-tracking`, for a page about one product. */
    product?: string
}

/**
 * How to install PostHog in an app. People get the agent prompt, then the Wizard command, then the manual steps: as tabs
 * with `manual`, or as two blocks in order without it. Agents (the page's Markdown export) get the install steps only.
 */
export default function InstallPostHog({ framework, manual, product }: InstallPostHogProps): JSX.Element {
    const project = framework ? `your ${framework} project` : 'your project'
    const prompt = agentPrompt(product?.replace(/-/g, ' '))
    const wizardCommand = product ? `${HOG_WIZARD_COMMAND} ${product}` : HOG_WIZARD_COMMAND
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
            {wizardCommand}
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
                <AgentInstallSteps product={product} />
            </Audience.Agents>
        </Audience>
    )
}
