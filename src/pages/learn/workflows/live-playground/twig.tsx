import React from 'react'
import LivePlaygroundPage, { SectionIntro } from 'components/Learn/LivePlaygroundPage'
import { SessionReplayLinkFigure } from 'components/Learn/TwigExhibits/ProductAnalyticsIdentityExhibits'
import OSButton from 'components/OSButton'

export default function WorkflowsLearnByDoing(): JSX.Element {
    return (
        <LivePlaygroundPage
            productHandle="workflows_emails"
            productName="Workflows"
            subtitle="Watch a recorded visit, or try the email playground"
        >
            <SectionIntro title="See where your data comes from">
                See how real activity on a website generates product data, events, and identities in PostHog. An
                automation can start from any of these events.
            </SectionIntro>
            <SessionReplayLinkFigure autoPlay />
            <SectionIntro title="Follow an email">
                The email playground is a separate simulation, not part of the visit above. Send a booking confirmation,
                break something on its way, and see who notices.
            </SectionIntro>
            <OSButton asLink to="/learn/workflows/live-playground/follow-an-email" variant="primary" size="md">
                Open the email playground
            </OSButton>
        </LivePlaygroundPage>
    )
}
