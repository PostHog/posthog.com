import React from 'react'
import { EmailDeliveryFigure } from 'components/Learn/EmailJourney/figures'
import LearnLanding from 'components/Learn/LearnLanding'
import LearnPage, { LearnLandingProps } from 'components/Learn/LearnPage'
import Link from 'components/Link'

const WorkflowsLearnLanding = (props: LearnLandingProps): JSX.Element => (
    <LearnLanding
        {...props}
        playground={{
            figure: (
                <>
                    <EmailDeliveryFigure />
                    <p className="m-0 leading-relaxed">
                        This is a confirmation on its way from Twig to Edgar.{' '}
                        <Link to="/learn/workflows/live-playground/follow-an-email" className="font-semibold underline">
                            Open the email playground
                        </Link>{' '}
                        to break something on the way.
                    </p>
                </>
            ),
            fullWidth: true,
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
