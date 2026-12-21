import React from 'react'
import LearnLanding from 'components/Learn/LearnLanding'
import LearnPage from 'components/Learn/LearnPage'

export default function WorkflowsLearn(): JSX.Element {
    return (
        <LearnPage
            productHandle="workflows_emails"
            title="Send email with PostHog Workflows – Learn – PostHog"
            description="Send transactional email from your app, build marketing campaigns around product events, and measure what people do next."
            landing={LearnLanding}
        />
    )
}
