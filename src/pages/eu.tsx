import React from 'react'
import SEO from 'components/seo'
import Editor from 'components/Editor'
import OSButton from 'components/OSButton'
import Link from 'components/Link'
import { Accordion } from 'components/RadixUI/Accordion'

// All copy comes from contents/blog/posthog-cloud-eu.mdx. Keep the two in sync.
const SIGNUP_URL = 'https://eu.posthog.com/signup'
const LOGIN_URL = 'https://eu.posthog.com/login'
const LINK_CLASS = 'underline text-red dark:text-yellow'

const FACTS = [
    { label: 'Hosting', value: 'AWS eu-central-1 in Frankfurt, Germany' },
    { label: 'App and login', value: 'eu.posthog.com' },
    { label: 'SDK host', value: 'https://eu.i.posthog.com' },
    { label: 'Price', value: 'The same as PostHog Cloud US, with the same free tier' },
    { label: 'DPA', value: 'Available on every plan, including free' },
    {
        label: 'Privacy defaults',
        value: "New projects don't store IP addresses. AI data processing is off until an admin approves it.",
    },
]

const PRODUCTS = [
    { name: 'Product analytics', to: '/product-analytics' },
    { name: 'Web analytics', to: '/web-analytics' },
    { name: 'Session replay', to: '/session-replay' },
    { name: 'Feature flags', to: '/feature-flags' },
    { name: 'Experiments', to: '/experiments' },
    { name: 'Error tracking', to: '/error-tracking' },
    { name: 'Surveys', to: '/surveys' },
    { name: 'AI observability', to: '/ai-observability' },
    { name: 'Data warehouse', to: '/docs/data-warehouse' },
    { name: 'Data pipelines', to: '/data-pipelines' },
]

const STEPS = [
    {
        title: 'Create an EU account',
        body: (
            <>
                You pick your region when you sign up, so start at{' '}
                <Link to={SIGNUP_URL} externalNoIcon className={LINK_CLASS}>
                    eu.posthog.com/signup
                </Link>
                .
            </>
        ),
    },
    {
        title: 'Point your SDKs at the EU host',
        body: (
            <>
                <Link to="/docs/getting-started/install" className={LINK_CLASS}>
                    Install PostHog
                </Link>{' '}
                as usual, but use <code>https://eu.i.posthog.com</code> as the host.
            </>
        ),
    },
    {
        title: 'Use the EU URLs everywhere else',
        body: (
            <>
                The{' '}
                <Link to="/docs/api" className={LINK_CLASS}>
                    API
                </Link>{' '}
                uses <code>https://eu.i.posthog.com</code> for public endpoints and <code>https://eu.posthog.com</code>{' '}
                for private ones. For the CLI, set <code>POSTHOG_CLI_HOST</code> to <code>https://eu.posthog.com</code>.
            </>
        ),
    },
]

const FAQ_ITEMS = [
    {
        trigger: 'Does data on PostHog Cloud EU leave the EU?',
        content: (
            <p>
                The data you send to PostHog is stored in the EU. Some of it can be processed outside the EU, for
                example by AI features (off by default), in transit through Cloudflare, or during support. Our{' '}
                <Link to="/dpa" className={LINK_CLASS}>
                    DPA
                </Link>{' '}
                covers these transfers, and the{' '}
                <Link to="/subprocessors" className={LINK_CLASS}>
                    subprocessors page
                </Link>{' '}
                lists where each one processes data.
            </p>
        ),
    },
    {
        trigger: 'Does PostHog Cloud EU make me GDPR compliant?',
        content: (
            <p>
                Not on its own. You still need to get consent from your users and comply with the rest of the GDPR.
                PostHog gives you consent controls, cookieless tracking, data deletion, and a DPA on every plan. See our{' '}
                <Link to="/docs/privacy/gdpr-compliance" className={LINK_CLASS}>
                    GDPR guidance
                </Link>
                .
            </p>
        ),
    },
    {
        trigger: 'What does PostHog Cloud EU cost?',
        content: (
            <p>
                The same as{' '}
                <Link to="/pricing" className={LINK_CLASS}>
                    PostHog Cloud US
                </Link>
                . The free tier resets every month, and after that you pay for what you use.
            </p>
        ),
    },
    {
        trigger: 'How do I know which region my account is in?',
        content: (
            <p>
                Check the URL when you are logged in. EU accounts live at <code>eu.posthog.com</code> and US accounts at{' '}
                <code>us.posthog.com</code>.
            </p>
        ),
    },
    {
        trigger: 'Can I move from PostHog Cloud US to PostHog Cloud EU?',
        content: (
            <p>
                Yes. Read{' '}
                <Link to="/blog/posthog-cloud-eu" className={LINK_CLASS}>
                    the full PostHog Cloud EU guide
                </Link>{' '}
                for the migration steps.
            </p>
        ),
    },
]

/** Sign up and log in. The sign-up always goes to EU, unlike SignupCTA, which picks a region by flag. */
function CTAs(): JSX.Element {
    return (
        <>
            <OSButton asLink to={SIGNUP_URL} variant="primary" size="xl" event="clicked EU signup">
                Sign up for PostHog Cloud EU
            </OSButton>
            <OSButton asLink to={LOGIN_URL} variant="secondary" size="xl">
                Log in
            </OSButton>
        </>
    )
}

export default function EU(): JSX.Element {
    return (
        <>
            <SEO
                title="PostHog Cloud EU"
                description="PostHog hosted in Frankfurt, Germany. Same products, same price as PostHog Cloud US."
            />
            <Editor
                slug="/eu"
                maxWidth="100%"
                disableFormatting
                bookmark={{
                    title: 'PostHog Cloud EU',
                    description: 'PostHog hosted in Frankfurt, Germany.',
                }}
            >
                <section className="flex flex-col items-start gap-4 pb-10 pt-8">
                    <h1 className="m-0 text-4xl font-bold leading-[1.1] tracking-tight @2xl:text-5xl">
                        PostHog, hosted in the EU
                    </h1>
                    <p className="m-0 max-w-xl text-lg text-secondary @2xl:text-xl">
                        Your data is stored in Frankfurt, Germany, and it costs the same as PostHog Cloud US.
                    </p>
                    <div className="flex flex-col gap-2 @xs:flex-row @xs:items-center">
                        <CTAs />
                    </div>
                </section>

                <section className="border-t border-primary py-8">
                    <h2 className="m-0 mb-4 text-2xl">At a glance</h2>
                    <dl className="m-0 grid gap-4 @xl:grid-cols-2 @4xl:grid-cols-3">
                        {FACTS.map(({ label, value }) => (
                            <div key={label} className="rounded border border-primary bg-primary p-4">
                                <dt className="text-sm font-semibold text-secondary">{label}</dt>
                                <dd className="m-0 mt-1">{value}</dd>
                            </div>
                        ))}
                    </dl>
                </section>

                <section className="border-t border-primary py-8">
                    <h2 className="m-0 mb-2 text-2xl">Every product, at no extra cost</h2>
                    <ul className="m-0 grid list-none gap-2 p-0 @md:grid-cols-2 @3xl:grid-cols-5">
                        {PRODUCTS.map(({ name, to }) => (
                            <li key={to}>
                                <OSButton asLink to={to} variant="secondary" width="full">
                                    {name}
                                </OSButton>
                            </li>
                        ))}
                    </ul>
                </section>

                <section className="border-t border-primary py-8">
                    <h2 className="m-0 mb-4 text-2xl">Set up in three steps</h2>
                    <ol className="m-0 grid gap-4 @3xl:grid-cols-3">
                        {STEPS.map(({ title, body }) => (
                            <li key={title}>
                                <h3 className="m-0 text-lg">{title}</h3>
                                <p className="m-0 mt-1 text-secondary">{body}</p>
                            </li>
                        ))}
                    </ol>
                </section>

                <section className="border-t border-primary py-8">
                    <h2 className="m-0 mb-6 text-2xl">Frequently asked questions</h2>
                    <Accordion
                        type="multiple"
                        triggerClassName="!px-3 !py-2"
                        contentClassName="!px-3 !py-2.5 !text-base !leading-relaxed"
                        items={FAQ_ITEMS}
                    />
                </section>

                <section className="border-t border-primary pb-16 pt-8">
                    <h2 className="m-0 text-2xl font-bold @2xl:text-3xl">Keep your data in the EU.</h2>
                    <div className="mt-5 flex flex-col items-start gap-2 @xs:flex-row @xs:items-center">
                        <CTAs />
                    </div>
                </section>
            </Editor>
        </>
    )
}
