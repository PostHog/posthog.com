import React from 'react'
import { graphql } from 'gatsby'
import { Helmet } from 'react-helmet'
import ReaderView from 'components/ReaderView'
import SEO from 'components/seo'
import Highlights from 'components/Scale/Highlights'
import Reliability from 'components/Scale/Reliability'
import { SignupCTA } from 'components/SignupCTA'
import { RoughAnnotation } from 'components/UI/RoughAnnotation'
import OSButton from 'components/OSButton'
import { EmptyState } from 'components/UI/EmptyState'
import { IconReceipt } from '@posthog/icons'
import type { ScaleData } from 'components/Scale/data'

const LOGIN_URL = 'https://app.posthog.com/login'

export default function ScalePage({ data }: { data: { scaleData: ScaleData | null } }): JSX.Element {
    return (
        <>
            <Helmet>
                <link rel="alternate" type="text/markdown" href="https://posthog.com/scale.md" />
            </Helmet>
            <SEO
                title="Scale and reliability - PostHog"
                description="How much data PostHog Cloud handles in a day, and how reliably."
                image="https://res.cloudinary.com/dmukukwp6/image/upload/scale_og_722e6dbcba.png"
                noindex
            />
            <ReaderView hideLeftSidebar hideRightSidebar showQuestions={false} title="scale" hideTitle>
                <div className="not-prose @container pb-20" data-scheme="primary">
                    {data.scaleData ? (
                        <Highlights data={data.scaleData} />
                    ) : (
                        <EmptyState.Root outlined className="mx-auto max-w-6xl py-16">
                            <EmptyState.Icon>
                                <IconReceipt />
                            </EmptyState.Icon>
                            <EmptyState.Title>The receipts are still printing</EmptyState.Title>
                            <EmptyState.Description>
                                We couldn’t load the usage numbers for this build. The live uptime below is still
                                current.
                            </EmptyState.Description>
                        </EmptyState.Root>
                    )}
                    <Reliability />
                    <section className="mx-auto mt-32 flex max-w-6xl flex-col gap-3">
                        <h2 className="m-0 text-2xl font-bold @3xl:text-4xl">
                            Want to be{' '}
                            <RoughAnnotation type="highlight" color="yellow" animateOnScroll>
                                <em>extra</em>
                            </RoughAnnotation>{' '}
                            sure we’re still online?
                        </h2>
                        <p className="m-0 text-secondary">Click one of these buttons to find out</p>
                        <div className="mt-4 flex flex-wrap items-center gap-3">
                            <SignupCTA size="lg" />
                            <OSButton asLink external variant="secondary" size="lg" to={LOGIN_URL}>
                                Sign in
                            </OSButton>
                        </div>
                    </section>
                </div>
            </ReaderView>
        </>
    )
}

export const query = graphql`
    {
        scaleData {
            ...ScaleDataFields
        }
    }
`
