import React from 'react'
import EmailPlayground from 'components/Learn/EmailJourney/EmailPlayground'
import LearnPage from 'components/Learn/LearnPage'

export default function WorkflowsPlayground(): JSX.Element {
    return (
        <LearnPage
            productHandle="workflows_emails"
            title="Follow an email – Workflows playground – PostHog"
            description="Send a booking confirmation, break something on its way, and see what your code, PostHog, and the guest each find out. A simulation of sending email with PostHog."
        >
            <EmailPlayground />
        </LearnPage>
    )
}
