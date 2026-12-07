import React from 'react'
import { graphql, useStaticQuery } from 'gatsby'
import Link from 'components/Link'
import { ProfileAvatar } from 'components/Forum/PostRow'

type ForumContributor = {
    profileId: number
    firstName: string | null
    lastName: string | null
    color: string | null
    gravatarURL: string | null
    avatarUrl: string | null
    answer: { subject: string; permalink: string }
}

function displayName({ firstName, lastName }: ForumContributor): string {
    return [firstName, lastName].filter(Boolean).join(' ') || 'Anonymous'
}

function sortByFirstName(contributors: ForumContributor[]): ForumContributor[] {
    return [...contributors].sort((first, second) =>
        displayName(first).localeCompare(displayName(second), 'en', { sensitivity: 'accent' })
    )
}

function ContributorCard({ contributor }: { contributor: ForumContributor }): JSX.Element {
    const { profileId, color, gravatarURL, avatarUrl, answer } = contributor
    const avatarProfile = { id: profileId, gravatarURL, avatar: { url: avatarUrl }, attributes: { color } }
    return (
        <li className="relative flex items-center gap-3 rounded-md border border-primary bg-primary p-4 hover:bg-accent">
            <ProfileAvatar profile={avatarProfile} className="size-10" />
            <div className="flex min-w-0 flex-col gap-0.5">
                <Link
                    to={`/forum/p/${answer.permalink}`}
                    className="block truncate text-base font-bold leading-6 !text-primary after:absolute after:inset-0"
                >
                    {displayName(contributor)}
                </Link>
                <span className="truncate text-sm leading-5 text-secondary">{answer.subject || 'Untitled thread'}</span>
            </div>
        </li>
    )
}

export default function ThankYou(): JSX.Element | null {
    const { allForumContributor } = useStaticQuery(graphql`
        query ThankYouContributors {
            allForumContributor {
                nodes {
                    profileId
                    firstName
                    lastName
                    color
                    gravatarURL
                    avatarUrl
                    answer {
                        subject
                        permalink
                    }
                }
            }
        }
    `)
    const contributors = sortByFirstName(allForumContributor.nodes)
    if (contributors.length === 0) return null
    return (
        <section className="mt-12">
            <div className="flex items-baseline justify-between gap-4">
                <h2 className="m-0 text-xl font-bold">Thank you</h2>
                <Link
                    to="/learn/forum"
                    className="shrink-0 whitespace-nowrap text-sm font-semibold text-primary hover:underline"
                >
                    Forum &rarr;
                </Link>
            </div>
            <p className="mb-0 mt-1 text-secondary">For answering another member's question in the forum this month.</p>
            <ul className="m-0 mt-5 grid list-none grid-cols-1 gap-4 p-0 @md:grid-cols-2 @3xl:grid-cols-4">
                {contributors.map((contributor) => (
                    <ContributorCard key={contributor.profileId} contributor={contributor} />
                ))}
            </ul>
        </section>
    )
}
