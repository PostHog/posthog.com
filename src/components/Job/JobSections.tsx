import React from 'react'
import { MDXProvider } from '@mdx-js/react'
import { MDXRenderer } from 'gatsby-plugin-mdx'
import Link from 'components/Link'
import { PrivateLink } from 'components/PrivateLink'
import TeamMember from 'components/TeamMember'
import { benefits } from 'components/Careers/Benefits'
import type { JobDescriptionSection } from './parseJobDescription'

export interface GitHubIssue {
    url: string
    number: number
    title: string
}

export interface JobPageProps {
    title: string
    teams: any[]
    location: string
    timezone?: string
    salaryRole?: string
    sections: JobDescriptionSection[]
    gitHubIssues: GitHubIssue[]
    mission?: string
    objectives?: string
    applicationId: string
    applicationInfo: any
    leftSidebar: React.ReactNode
}

const InternalLink = ({ to, children }: { to: string; children: React.ReactNode }) => (
    <Link to={to} state={{ newWindow: true }}>
        {children}
    </Link>
)

export const RoleDescription = ({ html }: { html: string }) => (
    <div
        className="[&>*:first-child]:mt-0 [&>*:last-child]:mb-0 [&_li>p]:my-0 [&>ul:first-child>li:first-child]:mt-0"
        dangerouslySetInnerHTML={{ __html: html }}
    />
)

export const AboutPostHog = () => (
    <>
        <p>
            PostHog is your product's context layer. It ingests and stores your analytics, errors, replays, and business
            data so you and your agents can query and act on it.
        </p>
        <p>
            <InternalLink to="/handbook/story">We launched out of Y Combinator's W20 cohort</InternalLink>. We've since
            shipped more than a dozen products, including:
        </p>
        <ul>
            <li>
                A suite of analytics and observability tools, including{' '}
                <InternalLink to="/product-analytics">product analytics</InternalLink>,{' '}
                <InternalLink to="/replay-vision">replay vision</InternalLink>,{' '}
                <InternalLink to="/ai-observability">AI observability</InternalLink>, and{' '}
                <InternalLink to="/error-tracking">error tracking</InternalLink>
            </li>
            <li>
                <InternalLink to="/mcp">PostHog MCP</InternalLink> for users and their agents to query and act on their
                product and business data
            </li>
            <li>
                <InternalLink to="/context-warehouse/managed-warehouse">Data warehouse</InternalLink> so users can query
                product and customer data together using custom SQL insights
            </li>
        </ul>
        <p>We are:</p>
        <ol>
            <li>
                <strong>Product-led.</strong> More than 500K organizations have installed PostHog, mostly driven by
                word-of-mouth. We have intensely strong product-market fit.
            </li>
            <li>
                <strong>
                    <Link to="https://paulgraham.com/aord.html" external>
                        Default alive
                    </Link>
                    .
                </strong>{' '}
                Revenue is growing incredibly quickly, and we're very efficient. We raise money to push ambition and
                grow faster, not to keep the lights on.
            </li>
            <li>
                <strong>Well-funded.</strong> We've raised $194m from some of the world's top investors. We're set up
                for a long, ambitious journey.
            </li>
        </ol>
        <p>
            We're focused on building an awesome product for end users, hiring exceptional teammates, shipping fast, and{' '}
            <InternalLink to="/deskhog">being as weird as possible</InternalLink>.
        </p>
    </>
)

export const CompanyValues = () => (
    <ul>
        <li>
            <strong>Transparency:</strong> Everyone can read about our roadmap, how we pay (or even let go of) people,
            our strategy, and how we work, in our <InternalLink to="/handbook">public company handbook</InternalLink>.
            Internally, we share revenue, notes and slides from board meetings, and fundraising plans, so everyone has
            the context they need to make good decisions.
        </li>
        <li>
            <strong>Autonomy:</strong> We don't tell anyone what to do. Everyone chooses what to work on next based on
            what's going to have the biggest impact on our customers, and what they find interesting and motivating to
            work on. <InternalLink to="/handbook/wide-company">Engineers lead product teams</InternalLink> and{' '}
            <InternalLink to="/handbook/which-products">make product decisions</InternalLink>. Teams are flexible and
            easy to change when needed.
        </li>
        <li>
            <strong>Shipping fast:</strong> <InternalLink to="/handbook/values#why-not-now">Why not now?</InternalLink>{' '}
            We want to build a lot of products; we can't do that shipping at a normal pace. We've built the company
            around small teams – autonomous, highly-efficient groups of{' '}
            <InternalLink to="/founders/cracked-manifesto">cracked engineers</InternalLink> who can outship much larger
            companies because they own their products end-to-end.
        </li>
        <li>
            <strong>Time for building:</strong> Nothing gets shipped in a meeting. We're a natively remote company. We
            default to async communication – PRs &gt; Issues &gt; Slack. Tuesdays and Thursdays are{' '}
            <InternalLink to="/handbook/company/culture#were-on-the-makers-schedule">meeting-free days</InternalLink>,
            and we prioritize heads down building time over perfect coordination. This will be the most productive job
            you've ever had.
        </li>
        <li>
            <strong>Being weird:</strong> Weird means redesigning an already world-class website for the 5th time. It
            means shipping <em>literally</em> every product that relates to customer data. It means building an{' '}
            <InternalLink to="/deskhog">objectively unnecessary developer toy</InternalLink> with dubious shareholder
            value. Doing weird stuff is a competitive advantage. And it's fun.
        </li>
    </ul>
)

export const BenefitsList = () => (
    <>
        <ul className="m-0 grid list-none grid-cols-1 gap-x-8 gap-y-3 p-0 @lg:grid-cols-2">
            {benefits.map(({ title, image }) => (
                <li key={title} className="m-0 flex items-center gap-3 p-0 leading-tight">
                    <img
                        className="m-0 size-6 shrink-0 object-contain brightness-[0.45] dark:brightness-150"
                        alt=""
                        src={image}
                    />
                    {title.replace(/\.$/, '')}
                </li>
            ))}
        </ul>
        <p>
            Get more details about our benefits on the <InternalLink to="/careers#benefits">careers page</InternalLink>.
        </p>
    </>
)

export const TypicalTasks = ({ issues }: { issues: GitHubIssue[] }) => (
    <>
        <p>Here are some open GitHub issues you could help solve:</p>
        <ul className="m-0 grid list-none gap-3 p-0">
            {issues.map(({ url, number, title }) => (
                <li key={number} className="m-0 flex items-baseline gap-2 p-0">
                    <span className="font-code text-13 text-secondary">#{number}</span>
                    <Link to={url} external>
                        {title}
                    </Link>
                </li>
            ))}
        </ul>
    </>
)

const teamMdxComponents = { HideFromJobPosting: () => null, PrivateLink, TeamMember }

export const TeamObjectives = ({ mission, objectives }: { mission?: string; objectives: string }) => (
    <MDXProvider components={teamMdxComponents}>
        {mission && <MDXRenderer>{mission}</MDXRenderer>}
        <MDXRenderer>{objectives}</MDXRenderer>
    </MDXProvider>
)

export const AccommodationNote = () => (
    <p>
        If you have a disability, or need any accommodations or adjustments, please let us know how we can make the
        interview process better for you. We're happy to help!
    </p>
)

interface JobTeamMember {
    id: string
    name: string
    role?: string
    avatar?: string
    location?: string
    country?: string
    color?: string
    likesPineapple: boolean | null
}

export const teamMembersOf = (team: any): JobTeamMember[] =>
    (team.profiles?.data || []).map(({ id, attributes }: any) => ({
        id,
        name: [attributes.firstName, attributes.lastName].filter(Boolean).join(' '),
        role: attributes.companyRole,
        avatar: attributes.avatar?.data?.attributes?.url?.replace('/upload/', '/upload/w_96,c_limit,q_auto,f_auto/'),
        location: attributes.location,
        country: attributes.country,
        color: attributes.color,
        likesPineapple: attributes.pineappleOnPizza,
    }))

export const pineappleVerdict = (members: JobTeamMember[]): string | null => {
    const votes = members.filter(({ likesPineapple }) => typeof likesPineapple === 'boolean')
    if (votes.length === 0) return null
    const fans = votes.filter(({ likesPineapple }) => likesPineapple).length
    const percentage = Math.round((fans / votes.length) * 100)
    if (percentage === 50) return 'Evenly split on pineapple on pizza. You could break the tie.'
    return percentage > 50
        ? `${percentage}% say pineapple belongs on pizza.`
        : `${100 - percentage}% say pineapple does not belong on pizza.`
}
