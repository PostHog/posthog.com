import React from 'react'
import Link from 'components/Link'
import useProducts from 'hooks/useProducts'
import imgEnterprise1 from '../images/plan-enterprise1.svg'
import imgEnterprise2 from '../images/plan-enterprise2.svg'

const plans = {
    enterprise: [
        {
            title: 'Enterprise',
            image: imgEnterprise1,
            popular: false,
            price: 'Starts at $2k',
            priceDetail: '/month',
            description: 'Ideal for companies need scalability and enterprise features',
            callToAction: 'Contact sales',
            callToActionDest: {
                type: 'url',
                value: 'mailto:sales@posthog.com?subject=Enquiry%20about%20enterprise%20supported%20plan',
            },
            benefits: [
                '<span class="p-plan-benefit-lg">Everything in Open Source, plus:</span>',
                'ClickHouse database for Petabyte scale',
                'Integrations with services like Zapier',
                'Permissioning and multiple projects',
                'Dedicated support',
                'SSO/SAML',
                'Export to data lakes',
            ],
        },
        {
            title: 'Supported Enterprise',
            image: imgEnterprise2,
            popular: true,
            price: 'Custom',
            priceDetail: 'contact us',
            description:
                'Ideal for companies that do not want the hassle of managing PostHog, but want to own their data.',
            callToAction: 'Contact sales',
            wraps: false,
            callToActionDest: {
                type: 'url',
                value: 'mailto:sales@posthog.com?subject=Enquiry%20about%20enterprise%20supported%20plan',
            },
            benefits: [
                '<span class="p-plan-benefit-lg">Everything in Enterprise, plus:</span>',
                'PostHog deploys and maintains everything (in your own infrastructure)',
                'Uptime and scalability SLAs',
            ],
        },
    ],
}

// Billing sets `no_billing_limit` on Logs custom retention once the Logs billing limit stops capping it,
// which turns the notes below on by themselves
const RetentionLimitNote = ({ children, otherwise = null }) => {
    const { products } = useProducts()
    const noBillingLimit = products
        .find((product) => product.handle === 'logs')
        ?.billingData?.addons?.some(
            (addon) => addon.type === 'logs_retention_custom' && addon.no_billing_limit === true
        )
    return noBillingLimit ? children : otherwise
}

const faqs = [
    {
        q: 'How do I know how much PostHog will cost?',
        a: (
            <p>
                The easiest way is to sign up, set your billing limit to $0 (if you expect to go over), and install
                PostHog. You'll get an accurate projection after just a few days. You can also read our doc on{' '}
                <Link to="/docs/billing/estimating-usage-costs">estimating usage and costs</Link>.
            </p>
        ),
    },
    {
        q: 'Do I pay anything for stored data (events, exceptions, replays, logs, etc.)?',
        a: (
            <p>
                Not for most products. You pay for what you capture, ingest, or sync in a given month, and storing it
                costs nothing extra. The exception is Logs custom retention: if you keep logs or traces longer than the
                14-day default, each GB costs $0.05 for every month you keep it.
            </p>
        ),
    },
    {
        q: 'What does the price of an event include?',
        a: (
            <p>
                Collecting the event, processing it, storing it, and every query you run on it in PostHog. It also pays
                for the engineers who keep that pipeline running, so your data arrives complete and correct.{' '}
                <Link to="/docs/billing/what-you-pay-for-per-event">Our docs</Link> explains each step.
            </p>
        ),
    },
    {
        q: 'What does the price of a session recording include?',
        a: (
            <p>
                Recording the session without slowing your product down, masking private data on the device, storing the
                recording, and playback for everyone on your team.{' '}
                <Link to="/docs/billing/what-you-pay-for-per-recording">Our docs</Link> explain each step.
            </p>
        ),
    },
    {
        q: 'What does the price of a feature flag include?',
        a: (
            <p>
                Answering on every page load, giving each user the same answer every time, targeting on your user data,
                and keeping your product working when something fails. You pay per flag request, not per flag, and
                experiments bill as flag requests too.{' '}
                <Link to="/docs/billing/what-you-pay-for-per-feature-flag">Our docs</Link> explain each step.
            </p>
        ),
    },
    {
        q: 'How long does PostHog retain data (events, recordings, logs)?',
        a: (
            <>
                <p>
                    Events are retained for 1 year on free plans and 2 years on pay-as-you-go plans. Platform packages
                    let you set a custom retention policy to keep events for longer: up to 3 years on Boost, 5 years on
                    Scale, and 7 years on Enterprise. For more information on data retention, see the{' '}
                    <Link to="/docs/data/events-retention">events data retention docs</Link>.
                </p>
                <p>
                    Recordings on the free plan are retained for 1 month. On the pay-as-you-go plan, recordings are
                    retained for 90 days. The Boost and Scale add-ons can increase this to up to one year. The
                    Enterprise add-on can increase retention to 5 years.
                </p>
                <p>
                    Logs are retained for 14 days by default. You can set custom retention per service or per source.
                    Custom retention bills for the data you keep, not this month's usage: each GB costs $0.05 for every
                    month you keep it, until it expires.
                    <RetentionLimitNote>
                        {' '}
                        Your Logs billing limit stops ingestion but doesn't cap custom retention, and custom retention
                        can't have a limit of its own.
                    </RetentionLimitNote>
                </p>
            </>
        ),
    },
    {
        q: 'What happens after the data retention period elapses?',
        a: <p>Any data stored for more than the retention period may be permanently deleted from our systems.</p>,
    },
    {
        q: 'Is there a free trial on paid plans?',
        a: (
            <p>
                We have a generous free tier on every paid plan so you can try out all the features available on PostHog
                before paying (though you will need to enter your credit card to unlock those features). If you have
                additional needs, such as enterprise features, please{' '}
                <Link to="/talk-to-a-human">get in touch with our sales team</Link>.
            </p>
        ),
    },
    {
        q: 'What currency are your prices in?',
        a: <p>All prices are in US Dollars (USD), excluding taxes.</p>,
    },
    {
        q: 'Do you offer a discount for non-profits?',
        a: (
            <p>
                Yes in most cases! Create your account,{' '}
                <Link to="/talk-to-a-human">contact the sales team for help</Link> with some basic details on your
                organization. We will then apply a discount.
            </p>
        ),
    },
    {
        q: 'Are there any minimums or annual commitments?',
        a: (
            <p>
                Nope. We can, however, offer annual commitments (for example, to maintain pricing) if you need them as
                part of an enterprise agreement.
            </p>
        ),
    },
    {
        q: "How does PostHog's pricing work?",
        a: (
            <>
                <p>
                    PostHog has per-product usage-based pricing. This means you only pay for what you use, such as
                    events captured, sessions recorded, and flags requested.
                </p>
                <p>
                    PostHog is free to use and each product has a generous free monthly allowance (1M events for
                    analytics, 5K session replays, 1M feature flag requests, and more). There is no minimum spend or
                    annual contracts needed and you can set billing limits so you're never surprised.
                </p>
            </>
        ),
    },
    {
        q: 'Which plan is right for me?',
        a: (
            <p>
                For nearly everyone, the pay-as-you-go plan is the right choice. It unlocks all of the features of
                PostHog and remains free if you stay within the limits each month (which you can set billing limits to
                do).
            </p>
        ),
    },
    {
        q: 'What happens if I hit or go over the free limit?',
        a: (
            <p>
                On the pay-as-you-go plan, we charge based on usage for everything above the free allowance. On the free
                plan, any additional events are permanently dropped and feature flags will return a default quota
                limited response.
            </p>
        ),
    },
    {
        q: 'Do free tier limits reset every month?',
        a: (
            <p>
                Yes. Every month, your usage is reset and you get another 1M events, 5K session replays, and more to
                use. Unused free tier limits do not rollover. Logs custom retention has no free tier. It bills for the
                data you keep, not this month's usage.
            </p>
        ),
    },
    {
        q: 'Can I set a billing limit?',
        a: (
            <p>
                Yes, you can set a billing limit for <RetentionLimitNote otherwise="each">most</RetentionLimitNote> of
                PostHog's products separately in your organization's{' '}
                <Link to="https://app.posthog.com/organization/billing">billing settings</Link>.
                <RetentionLimitNote>
                    {' '}
                    Logs custom retention can't have a limit, and your Logs limit doesn't cap it.
                </RetentionLimitNote>{' '}
                Check out our doc on <Link to="/docs/billing/limits-alerts">billing limits and alerts</Link> for more
                information.
            </p>
        ),
    },
    {
        q: 'What happens if I hit my billing limit?',
        a: (
            <p>
                If you've set a billing limit and your usage hits it, any additional events are permanently dropped and
                feature flags will return a default quota limited response. PostHog will never charge you more than what
                you've set as your billing limit.
                <RetentionLimitNote>
                    {' '}
                    The exception is Logs custom retention, which your Logs limit doesn't cap.
                </RetentionLimitNote>
            </p>
        ),
    },
    {
        q: 'How is usage calculated?',
        a: (
            <p>
                Usage is calculated on a per-product level. Events for product and web analytics, recordings for session
                replay, requests for feature flags and experiments, exceptions for error tracking, responses for
                surveys, synced rows for sources, messages for workflows, GB ingested for logs, and GB-months kept for
                Logs custom retention.
            </p>
        ),
    },
    {
        q: 'Do multiple projects share usage and free allowances?',
        a: (
            <p>
                Yes. Billing is organization-wide, so usage from all your projects is combined into one bill with one
                free allowance. Adding projects doesn't add extra free usage. The free plan includes one project, and
                paid plans include more. See{' '}
                <Link to="/docs/settings/projects#how-to-organize-projects">how to organize projects</Link> for our
                recommended development, staging, and production setup.
            </p>
        ),
    },
    {
        q: 'How can I manage my spend?',
        a: (
            <p>
                You monitor your usage and set billing limits on the billing page in-app. This shows how much you've
                spent, projected spend, and a billable usage dashboard. Many products, like{' '}
                <Link to="/docs/product-analytics/cutting-costs">product analytics</Link> and{' '}
                <Link to="/docs/feature-flags/cutting-costs">feature flags</Link>, also have docs on cutting costs.
            </p>
        ),
    },
    {
        q: 'Can I cancel my plan at any time?',
        a: (
            <p>
                Yes, you can cancel your plan by setting a billing limit at any time and we'll only charge for what you
                use.
                <RetentionLimitNote> Billing limits don't cap Logs custom retention.</RetentionLimitNote> If you have an{' '}
                <Link to="/side-project-insurance">accidental spike</Link>, talk to us and we'll help you sort it out.
            </p>
        ),
    },
    {
        q: 'Is PostHog cheaper than competitors?',
        a: (
            <>
                <p>
                    Usually, yes, and often by a significant margin. Because PostHog provides multiple products teams
                    need, we're able to charge less than competitors. We aim to be the cheapest option for each product
                    compared to major competitors.
                </p>
                <p>
                    Beyond the all-in-one advantage, most competitors offer time-limited free trials (typically 14-30
                    days) with restricted features; PostHog's free tier doesn't expire, includes full access to most
                    features, and resets every month, no credit card or sales call required.
                </p>
                <p>
                    You can read how we stack up against competitors like{' '}
                    <Link to="/compare/posthog-vs-amplitude">Amplitude</Link>,{' '}
                    <Link to="/compare/posthog-vs-mixpanel">Mixpanel</Link>,{' '}
                    <Link to="/compare/posthog-vs-heap">Heap</Link>,{' '}
                    <Link to="/compare/posthog-vs-fullstory">FullStory</Link>,{' '}
                    <Link to="/compare/posthog-vs-hotjar">Hotjar</Link>, <Link to="/compare/posthog-vs-ga4">GA4</Link>,
                    and a lot more in our <Link to="/compare">comparison blogs</Link>.
                </p>
            </>
        ),
    },
    {
        q: "What do I get with PostHog that I wouldn't get paying for multiple separate tools?",
        a: (
            <>
                <p>A lot less headache, mostly.</p>
                <p>
                    All your data lives in one place so you don't need to jump between tools or piece them together to
                    do analysis. With PostHog, you can go directly from a funnel to a replay to an error trace instead
                    of context switching to piece together what actually happened. You just need to install a single
                    SDK, manage a single bill, and sign a single contract (if you're into that sort of thing).
                </p>
                <p>
                    If you need a BAA for HIPAA compliance, it's one conversation instead of five. Your procurement team
                    will genuinely thank you.
                </p>
            </>
        ),
    },
    {
        q: 'When does billing start?',
        a: (
            <p>
                Usage starts being tracked as soon as you sign up for PostHog, but you aren't billed until 1 month
                later. For example, if I signed up on April 6th, my first month would be billed May 6th.
            </p>
        ),
    },
    {
        q: 'How often am I billed?',
        a: <p>You are billed once a month, on the same day each month.</p>,
    },
    {
        q: 'What payment methods does PostHog accept?',
        a: (
            <p>
                PostHog accepts credit or debit cards processed through Stripe. If you want to pay via invoice, you can{' '}
                <Link to="/talk-to-a-human">contact the sales team for help</Link>.
            </p>
        ),
    },
    {
        q: 'Do you support invoicing or purchase orders?',
        a: (
            <p>
                Yes, but you need to make an upfront credit purchase which can be done by{' '}
                <Link to="/talk-to-a-human">contacting our sales team</Link>.
            </p>
        ),
    },
    {
        q: 'Does PostHog have any setup fees or hidden costs?',
        a: <p>No. Our pricing is fully transparent.</p>,
    },
    {
        q: 'Can I use PostHog completely free forever?',
        a: (
            <p>
                Yes, as long as you stay under the free tier limits. Many of our users have used PostHog for free for
                years.
            </p>
        ),
    },
    {
        q: 'Do I need to pay for everything or only certain products?',
        a: (
            <p>
                You can choose what products you use and you don't need to pay for anything you don't want. You can set
                billing limits for the products you don't want to use to be extra safe too. PostHog's products still
                work if you only use them individually.
            </p>
        ),
    },
    {
        q: 'Does PostHog offer annual commitment discounts?',
        a: (
            <p>
                Yes. PostHog does offer bigger discounts for annual commitments above a certain spend. See{' '}
                <Link to="/docs/billing/pre-paid-plans">our doc on pre-paid plans</Link> for more.
            </p>
        ),
    },
]

export { plans, faqs }
