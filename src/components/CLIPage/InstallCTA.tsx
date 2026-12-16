import React, { useState } from 'react'
import { CodeBlock } from 'components/UI/CodeBlock'
import { AGENT_PROMPT, INSTALL_OPTIONS } from './install'

const SNIPPETS = [
    { id: 'agent', label: 'Agent prompt', language: 'text', code: AGENT_PROMPT },
    ...INSTALL_OPTIONS.map(({ file, ...option }) => ({ id: file, label: file, ...option })),
]

export default function InstallCTA({ heading }: { heading?: string }): JSX.Element {
    const [current, setCurrent] = useState('agent')
    return (
        <div className="not-prose">
            {heading && <p className="m-0 mb-2 font-bold">{heading}</p>}
            <CodeBlock snippets={SNIPPETS} value={current} onValueChange={setCurrent} />
            <p className="m-0 mt-2 text-sm text-secondary">
                {current === 'agent'
                    ? 'Paste it into Claude Code, Codex, or Cursor. The agent installs hog and runs hog setup.'
                    : 'Run it in a terminal. Then run hog setup in the folder of your app.'}
            </p>
        </div>
    )
}
