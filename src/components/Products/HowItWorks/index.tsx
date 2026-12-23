import React from 'react'
import CloudinaryImage from 'components/CloudinaryImage'
import Link from 'components/Link'
import { Card } from 'components/UI/Card'
import { SectionHeading } from 'components/Products/ReaderViewProduct/helpers'
import { SOURCES_URL, useSourceCountLabel } from 'components/Home/DataStory/sourceCount'
import { useCurrentProduct } from 'components/Products/ProductRedesign/context'

export const StepLink = ({ to, children }: { to: string; children: React.ReactNode }): JSX.Element => (
    <Link to={to} state={{ newWindow: true }} className="font-semibold text-primary underline underline-offset-2">
        {children}
    </Link>
)

const SourceCountLink = (): JSX.Element => <StepLink to={SOURCES_URL}>{useSourceCountLabel()} other tools</StepLink>

export type HowItWorksStep = {
    title: string
    description: React.ReactNode
    image: `https://res.cloudinary.com/${string}`
}

const STEPS: HowItWorksStep[] = [
    {
        title: 'Get the data in',
        description: (
            <>
                PostHog ingests product signals, and combines them with revenue, CRM, and support data from Stripe,
                HubSpot, Zendesk, and <SourceCountLink />.
            </>
        ),
        image: 'https://res.cloudinary.com/dmukukwp6/image/upload/step_1_ec91c0d70b.png',
    },
    {
        title: 'Query the data with your agent',
        description:
            'PostHog builds a profile of every user and team. Ask your agent why a customer churned, and it follows the trail to find the answer.',
        image: 'https://res.cloudinary.com/dmukukwp6/image/upload/step_2_a2507be9c6.png',
    },
    {
        title: 'Give the data to your agent to act',
        description: (
            <>
                <StepLink to="/docs/self-driving/scouts">Scouts</StepLink> watch your product 24/7 and file reports in
                your <StepLink to="/docs/self-driving/inbox">Inbox</StepLink>. Each report carries the context behind
                it, so your agent can pick it up and start.
            </>
        ),
        image: 'https://res.cloudinary.com/dmukukwp6/image/upload/step_3_5e1bd9bc02.png',
    },
    {
        title: 'Let PostHog self-drive',
        description: (
            <>
                With <StepLink to="/self-driving">self-driving</StepLink>, when a report is ready, PostHog writes the
                pull request for you. You review and merge. After the change ships, PostHog checks whether it worked.
            </>
        ),
        image: 'https://res.cloudinary.com/dmukukwp6/image/upload/step_4_64bba3e6eb.png',
    },
]

export default function HowItWorks(): JSX.Element {
    const { name, howItWorks } = useCurrentProduct() ?? {}
    const steps: HowItWorksStep[] = howItWorks ?? STEPS
    return (
        <>
            <SectionHeading>How {name} works</SectionHeading>
            <div className="@container">
                <div
                    className="grid gap-4 @3xl:grid-cols-[repeat(var(--steps),minmax(0,1fr))]"
                    style={{ '--steps': steps.length } as React.CSSProperties}
                >
                    {steps.map(({ title, description, image }, index) => (
                        <Card.Root key={title} className="h-full overflow-hidden">
                            <Card.Header className="gap-2">
                                <Card.Title>
                                    {index + 1}. {title}
                                </Card.Title>
                                <Card.Description className="leading-relaxed">{description}</Card.Description>
                            </Card.Header>
                            <div className="-mr-4 -mb-4 mt-auto flex">
                                <CloudinaryImage
                                    src={image}
                                    alt=""
                                    className="ml-auto w-full max-w-64"
                                    imgClassName="w-full"
                                />
                            </div>
                        </Card.Root>
                    ))}
                </div>
            </div>
        </>
    )
}
