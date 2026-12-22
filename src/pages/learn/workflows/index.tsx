import React from 'react'
import { TimeoutExercise } from 'components/Learn/EmailPlayground'
import LearnLanding from 'components/Learn/LearnLanding'
import LearnPage, { LearnLandingProps } from 'components/Learn/LearnPage'

const WorkflowsLearnLanding = (props: LearnLandingProps): JSX.Element => (
    <LearnLanding
        {...props}
        playground={{
            figure: <TimeoutExercise />,
            fullWidth: true,
            ownPlayground: {
                heading: 'Find a missing email.',
                text: 'Edgar booked a stay on Twig, our example vacation rental site. Twig asked PostHog to send his confirmation, and the request timed out. PostHog may or may not have it. Each email has a key, which PostHog uses to recognize an email it already has.',
                to: '/learn/workflows/live-playground',
                label: 'Open the email playground',
            },
        }}
    />
)

export default function WorkflowsLearn(): JSX.Element {
    return (
        <LearnPage
            productHandle="workflows_emails"
            title="Send email with PostHog Workflows – Learn – PostHog"
            description="Learn to send email with PostHog: transactional email from your own code, and automations and broadcasts for marketing."
            landing={WorkflowsLearnLanding}
        />
    )
}
