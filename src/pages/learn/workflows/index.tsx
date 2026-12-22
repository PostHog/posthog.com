import React from 'react'
import { EmailDeliveryFigure } from 'components/Learn/EmailJourney/figures'
import LearnLanding from 'components/Learn/LearnLanding'
import LearnPage, { LearnLandingProps } from 'components/Learn/LearnPage'

const WorkflowsLearnLanding = (props: LearnLandingProps): JSX.Element => (
    <LearnLanding
        {...props}
        playground={{
            figure: <EmailDeliveryFigure />,
            fullWidth: true,
            ownPlayground: {
                heading: 'Follow an email.',
                text: "Edgar booked a cabin on Twig, our example vacation rental site. Send his confirmation and watch it travel from Twig's code to his mail server. Then open the playground, break something on the way, and see what happens to the email.",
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
