import React from 'react'
import Emphasis from './Emphasis'
import StepFrame from './StepFrame'
import EventBoard from './Ingest/EventBoard'
import QueryScene from './Query/QueryScene'
import ActScene from './Act/ActScene'
import SelfDriveScene from './SelfDrive/SelfDriveScene'
import Link from 'components/Link'
import Highlights, { useStaticScaleData } from 'components/Scale/Highlights'
import { PREVIEW_SCALE_DATA } from './previewScaleData'
import { SOURCES_URL, useSourceCountLabel } from './sourceCount'

const StepLink = ({ to, children }: { to: string; children: React.ReactNode }): JSX.Element => (
    <Link to={to} state={{ newWindow: true }} className="underline underline-offset-2">
        {children}
    </Link>
)

const SourceCountLink = (): JSX.Element => <StepLink to={SOURCES_URL}>{useSourceCountLabel()} sources</StepLink>

type Step = {
    title: string
    description: React.ReactNode
    Scene: () => JSX.Element
}

const STEPS: Step[] = [
    {
        title: 'Get the data in',
        description: (
            <>
                PostHog ingests product signals from users and AI agents, and combines them with revenue, CRM, and
                support data from Stripe, HubSpot, Zendesk, and <SourceCountLink />.
            </>
        ),
        Scene: EventBoard,
    },
    {
        title: 'Query the data with your agent (or use ours)',
        description:
            'PostHog builds a profile of every user and team. Ask PostHog AI, or your own agent, why a customer churned, and it follows the trail to find the answer.',
        Scene: QueryScene,
    },
    {
        title: 'Give the data to your agent to act on',
        description: (
            <>
                <StepLink to="/docs/self-driving/scouts">Scouts</StepLink> watch your product 24/7 and file reports in
                your <StepLink to="/docs/self-driving/inbox">Inbox</StepLink>. Each report carries the context behind
                it, so your agent can pick it up and start.
            </>
        ),
        Scene: ActScene,
    },
    {
        title: 'Let PostHog drive',
        description: (
            <>
                Enable <StepLink to="/self-driving">Self-Driving</StepLink> and PostHog writes the pull request for you.
                You review and merge. After the change ships, PostHog checks whether it worked. Any new problem starts
                the loop again.
            </>
        ),
        Scene: SelfDriveScene,
    },
]

// Copy for the `homepage-data-story-hero` experiment variants (issue #23512). Variants 3 and 4
// drop the last step. The scenes are the same as in STEPS. Remove STEPS or this list when the
// experiment ends.
export const HERO_EXPERIMENT_STEPS: Step[] = [
    {
        title: "We collect and organize your product's context",
        description: (
            <>
                PostHog ingests product signals from users and agents, and combines them with revenue and customer data
                from <SourceCountLink />. All your context is stored in our{' '}
                <StepLink to="/warehouse">fully-managed warehouse</StepLink>.
            </>
        ),
        Scene: EventBoard,
    },
    {
        title: 'You ask PostHog anything (anywhere)',
        description: (
            <>
                Use PostHog headless with our <StepLink to="/mcp">MCP</StepLink>, ask{' '}
                <StepLink to="/ai">PostHog AI</StepLink>, or tag <StepLink to="/slack">PostHog in Slack</StepLink>. We
                build a complete profile of your product and customers, so you always get the answers you need.
            </>
        ),
        Scene: QueryScene,
    },
    {
        title: 'Your coding agent acts on the context',
        description: (
            <>
                PostHog monitors product signals 24/7 for problems and opportunities, and files them as reports to your{' '}
                <StepLink to="/docs/self-driving/inbox">Inbox</StepLink>. Each report gives your agents the context they
                need.
            </>
        ),
        Scene: ActScene,
    },
    {
        title: 'We ship the fix for you',
        description: (
            <>
                Enable <StepLink to="/self-driving">Self-Driving</StepLink> and PostHog writes the pull request for you.
                You review and merge. After the change ships, PostHog checks whether it worked. Any new problem starts
                the loop again.
            </>
        ),
        Scene: SelfDriveScene,
    },
]

export const HERO_EXPERIMENT_SCALE_HEADING = (
    <>
        Scaling{' '}
        <Emphasis className="bg-red/10 dark:bg-yellow/20 text-red dark:text-yellow">infra is our problem</Emphasis>, not
        yours
    </>
)

export const HERO_EXPERIMENT_SCALE_INTRO = (
    <>
        <StepLink to="/docs/privacy/soc2">SOC 2 Type 2</StepLink> compliant.{' '}
        <StepLink to="/docs/privacy/data-storage">US and EU residency</StepLink>.{' '}
        <StepLink to="/docs/privacy/hipaa-compliance">BAA</StepLink> available on request.
    </>
)

export const ScaleSection = ({
    className,
    heading,
    description,
}: {
    className?: string
    heading?: React.ReactNode
    description?: React.ReactNode
}): JSX.Element | null => {
    // PREVIEW ONLY: remove the fallback before merge.
    const scaleData = useStaticScaleData() ?? PREVIEW_SCALE_DATA
    if (!scaleData) return null
    if (!heading) return <Highlights data={scaleData} headingLevel="h2" className={className} />
    return (
        <section className={className}>
            <h2 className="mb-3">{heading}</h2>
            {description && <p className="mb-4">{description}</p>}
            <Highlights data={scaleData} headingLevel="h3" />
        </section>
    )
}

export const StepsSection = ({
    steps = STEPS,
    showHeading = true,
    showScale = true,
}: {
    steps?: Step[]
    showHeading?: boolean
    showScale?: boolean
}): JSX.Element => {
    return (
        <section>
            {showHeading && (
                <h2 className="mb-3">
                    How PostHog helps you{' '}
                    <Emphasis className="bg-red/10 dark:bg-yellow/20 text-red dark:text-yellow">
                        build better products
                    </Emphasis>{' '}
                </h2>
            )}
            {steps.map(({ title, description, Scene }, index) => (
                <StepFrame key={title} number={index + 1} title={title} description={description}>
                    <Scene />
                </StepFrame>
            ))}
            {showScale && <ScaleSection className="mt-24" />}
        </section>
    )
}
