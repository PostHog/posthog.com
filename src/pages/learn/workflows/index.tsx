import React from 'react'
import LearnLanding from 'components/Learn/LearnLanding'
import LearnPage from 'components/Learn/LearnPage'

export default function WorkflowsLearn(): JSX.Element {
    return (
        <LearnPage
            productHandle="workflows_emails"
            title="Send email with PostHog Workflows – Learn – PostHog"
            description="Learn to send email with PostHog: transactional email from your own code, and automations and broadcasts for marketing."
            landing={LearnLanding}
        />
    )
}
