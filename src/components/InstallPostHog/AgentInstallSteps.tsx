import React from 'react'
import { INSTALL_OPTIONS } from 'components/CLIPage/install'

const [installScript] = INSTALL_OPTIONS

// What an agent reads in a page's Markdown export. An agent that reads the page itself, rather than a pasted prompt,
// needs the commands, or it follows the manual guide on the same page.
export default function AgentInstallSteps({ product }: { product?: string }): JSX.Element {
    const setup = product ? `hog setup ${product}` : 'hog setup'
    return (
        <p>
            Install PostHog with hog, the PostHog CLI: run <code>{installScript.code}</code>, then <code>{setup}</code>{' '}
            in the project&apos;s folder, and follow its steps until it reports that PostHog is connected. When a step
            needs the person, <code>hog setup</code> gives you a link to pass on. Install the SDK by hand only when hog
            can&apos;t run here.
        </p>
    )
}
