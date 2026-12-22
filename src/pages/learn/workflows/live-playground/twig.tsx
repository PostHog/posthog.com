import React from 'react'
import { EmailDeliveryFigure } from 'components/Learn/EmailJourney/figures'
import LivePlaygroundPage, { SectionIntro } from 'components/Learn/LivePlaygroundPage'
import { SessionReplayLinkFigure } from 'components/Learn/TwigExhibits/ProductAnalyticsIdentityExhibits'
import Link from 'components/Link'

export default function WorkflowsLearnByDoing(): JSX.Element {
    return (
        <LivePlaygroundPage
            productHandle="workflows_emails"
            productName="Workflows"
            subtitle="Watch a recorded visit and follow a booking confirmation"
        >
            <SectionIntro title="See where your data comes from">
                See how real activity on a website generates product data, events, and identities in PostHog. An
                automation can start from any of these events.
            </SectionIntro>
            <SessionReplayLinkFigure autoPlay />
            <SectionIntro title="Follow an email">
                When a guest books on Twig, its code sends a confirmation. Watch it travel to the guest's mail server.
                Then{' '}
                <Link to="/learn/workflows/live-playground/follow-an-email" className="font-semibold underline">
                    open the email playground
                </Link>{' '}
                and break something on the way.
            </SectionIntro>
            <EmailDeliveryFigure />
        </LivePlaygroundPage>
    )
}
