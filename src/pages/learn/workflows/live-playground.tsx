import React from 'react'
import EmailPlayground from 'components/Learn/EmailPlayground'
import LearnPage from 'components/Learn/LearnPage'

export default function WorkflowsPlayground(): JSX.Element {
    return (
        <LearnPage
            productHandle="workflows_emails"
            title="Find a missing email – Workflows playground – PostHog"
            description="Retry a transactional email that timed out, choose its idempotency key, and read its status. A simulation of sending email with PostHog."
        >
            <EmailPlayground />
        </LearnPage>
    )
}
