import React from 'react'
import AgentPromptsPage from 'components/Learn/AgentPromptsPage'
import { WORKFLOWS_PROMPTS } from 'components/Learn/learnPrompts'

export default function WorkflowsAgentTeaching(): JSX.Element {
    return <AgentPromptsPage {...WORKFLOWS_PROMPTS} />
}
