import { IconCheck, IconX } from '@posthog/icons'
import { CallToAction } from 'components/CallToAction'
import Link from 'components/Link'
import { Logo } from '@posthog/brand/logo'
import React, { useState } from 'react'
const companies = {
    Amplitude: {
        comparisonURL: '/compare/posthog-vs-amplitude',
    },
    AmplitudeExperiment: {
        comparisonURL: '',
    },
    Mixpanel: {
        comparisonURL: '/compare/posthog-vs-mixpanel',
    },
    Heap: {
        comparisonURL: '/compare/posthog-vs-heap',
    },
    FullStory: {
        comparisonURL: '/compare/posthog-vs-fullstory',
    },
    GA4: {
        comparisonURL: '/compare/posthog-vs-ga4',
    },
    Hotjar: {
        comparisonURL: '/compare/posthog-vs-hotjar',
    },
    Optimizely: {
        comparisonURL: '/compare/posthog-vs-optimizely',
    },
    LaunchDarkly: {
        comparisonURL: '/compare/posthog-vs-launchdarkly',
    },
    Pendo: {
        comparisonURL: '/compare/posthog-vs-pendo',
    },
    Matomo: {
        comparisonURL: '/compare/posthog-vs-matomo',
    },
    LogRocket: {
        comparisonURL: '/compare/posthog-vs-logrocket',
    },
    Sentry: {
        comparisonURL: '/compare/posthog-vs-sentry',
    },
    VWO: {
        comparisonURL: '',
    },
    Flagsmith: {
        comparisonURL: '',
    },
    GrowthBook: {
        comparisonURL: '/compare/posthog-vs-growthbook',
    },
    Sprig: {
        comparisonURL: '',
    },
    BugSnag: {
        comparisonURL: '',
    },
    Datadog: {
        comparisonURL: '',
    },
    Langfuse: {
        comparisonURL: '',
    },
    Langsmith: {
        comparisonURL: '',
    },
    Helicone: {
        comparisonURL: '',
    },
    PostHog: {
        comparisonURL: '',
    },
}

export default function Comparison({ comparison, columnCount, truncate, className }) {
    const [collapsed, setCollapsed] = useState(truncate)
    const activeCompanies = Object.keys(companies).filter((company) =>
        comparison.some(({ companies }) => Object.keys(companies).includes(company))
    )
    return (
        <>
            <div className={`max-w-vw pb-2 mb-10 md:mb-20 [justify-content:_safe_center] overflow-auto ${className}`}>
                <div
                    className={`flex-1 grid md:grid-cols-${columnCount} grid-cols-${
                        columnCount + 1
                    } text-sm md:text-base divide-y divide-border dark:divide-border-dark mx-auto min-w-[600px] md:min-w-fit ${
                        collapsed
                            ? 'h-[460px] overflow-hidden relative after:absolute after:w-full after:h-24 after:bottom-0 after:left-0 after:bg-gradient-to-b after:from-transparent dark:after:via-dark/80 dark:after:to-dark after:via-light/80 after:to-light after:z-10'
                            : ' '
                    }`}
                >
                    {/* header row */}
                    <div className="bg-accent leading-tight p-2 mt-2 border-t border-input">
                        <strong></strong>
                    </div>
                    {activeCompanies.map((company) => {
                        const { comparisonURL } = companies[company]
                        return company.toLowerCase() === 'posthog' ? (
                            <div className="bg-white dark:bg-accent-dark !border-t-2 !border-x-2  !border-l-blue !border-r-blue !border-t-blue rounded-sm rounded-bl-none rounded-br-none leading-tight p-2 flex justify-center items-center md:col-span-1 col-span-2">
                                <Logo className="w-32" width="auto" />
                            </div>
                        ) : (
                            <div key={company} className="bg-accent leading-tight p-2 mt-2 text-center">
                                <strong className="block">{company}</strong>
                                {comparisonURL && (
                                    <span className="block text-[12px] md:text-sm leading-tight">
                                        <Link to={comparisonURL}>Compare to PostHog</Link>
                                    </span>
                                )}
                            </div>
                        )
                    })}

                    {/* body row */}
                    {comparison.map(({ feature, companies }) => {
                        return (
                            <>
                                <div className="p-2 text-sm" dangerouslySetInnerHTML={{ __html: feature }}></div>
                                {activeCompanies.map((company) => {
                                    const featureAvailable = companies[company]
                                    return (
                                        <div
                                            key={company}
                                            className={`p-2 text-center flex justify-center ${
                                                company.toLowerCase() === 'posthog'
                                                    ? 'bg-white dark:bg-accent-dark !border-x-2 !border-l-blue !border-r-blue md:col-span-1 col-span-2'
                                                    : ''
                                            }`}
                                        >
                                            {typeof featureAvailable === 'string' ? (
                                                <span
                                                    className="text-sm"
                                                    dangerouslySetInnerHTML={{ __html: featureAvailable }}
                                                />
                                            ) : featureAvailable ? (
                                                <IconCheck className="w-6 text-green" />
                                            ) : (
                                                <IconX className="w-6 text-red" />
                                            )}
                                        </div>
                                    )
                                })}
                            </>
                        )
                    })}
                    <div />
                    {activeCompanies.map((company) => {
                        return company.toLowerCase() === 'posthog' ? (
                            <div className="p-2 bg-white dark:bg-accent-dark !border-x-2 !border-b-2 !border-x-blue !border-b-blue rounded rounded-tl-none rounded-tr-none text-center md:col-span-1 col-span-2">
                                <CallToAction href="https://app.posthog.com/sigup" type="primary" size="md">
                                    Get started - free
                                </CallToAction>
                            </div>
                        ) : (
                            <div />
                        )
                    })}
                </div>
            </div>
            {collapsed && (
                <div className="-mt-10 mb-10 text-center z-20 relative">
                    <CallToAction onClick={() => setCollapsed(false)} className="mt-4 max-w-sm">
                        See full comparison
                    </CallToAction>
                </div>
            )}
        </>
    )
}
