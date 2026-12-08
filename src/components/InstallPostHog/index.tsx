import React from 'react'
import Tab from 'components/Tab'
import Link from 'components/Link'
import { SingleCodeBlock } from 'components/CodeBlock'
import Audience from 'components/Docs/Audience'
import { AGENT_PROMPT } from 'components/CLIPage/install'

/** Runs hog's setup once, without installing hog. */
export const HOG_SETUP_COMMAND = 'npx hog setup'

type InstallPostHogProps = {
    /** Names the project in the copy, e.g. "React". */
    framework?: string
    /** The "Manual" tab. Leave it out where the page has its own manual options, such as other tabs. */
    manual?: React.ReactNode
}

/**
 * How to install PostHog in an app. People get tabs: the agent prompt, then `npx hog setup`, then the manual steps.
 * Agents (the page's Markdown export) get the agent prompt only.
 */
export default function InstallPostHog({ framework, manual }: InstallPostHogProps): JSX.Element {
    const project = framework ? `your ${framework} project` : 'your project'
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
                                    {AGENT_PROMPT}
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
                <p>{AGENT_PROMPT}</p>
            </Audience.Agents>
        </Audience>
    )
}
