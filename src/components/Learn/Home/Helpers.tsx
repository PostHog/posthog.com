import React from 'react'
import { graphql, useStaticQuery } from 'gatsby'
import Link from 'components/Link'
import TopicIcon from 'components/Forum/TopicIcon'
import { ProfileAvatar } from 'components/Forum/PostRow'

type ForumContributor = {
    profileId: number
    firstName: string | null
    lastName: string | null
    color: string | null
    gravatarURL: string | null
    avatarUrl: string | null
    topTopic: { label: string; slug: string; icon: string | null } | null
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
    const { profileId, color, gravatarURL, avatarUrl, topTopic } = contributor
    const avatarProfile = { id: profileId, gravatarURL, avatar: { url: avatarUrl }, attributes: { color } }
    return (
        <li className="flex items-center gap-3 rounded-md border border-primary bg-primary p-4">
            <ProfileAvatar profile={avatarProfile} className="size-10" />
            <div className="flex min-w-0 flex-col gap-0.5">
                <Link
                    to={`/community/profiles/${profileId}`}
                    className="block truncate text-base font-bold leading-6 !text-primary hover:underline"
                >
                    {displayName(contributor)}
                </Link>
                <span className="flex h-5 min-w-0 items-center text-sm leading-5">
                    {topTopic && (
                        <Link
                            to={`/forum/t/${topTopic.slug}`}
                            wrapperClassName="flex min-w-0"
                            className="inline-flex min-w-0 max-w-full items-center gap-1 !text-secondary hover:underline"
                        >
                            <TopicIcon icon={topTopic.icon} className="size-4" />
                            <span className="truncate">{topTopic.label}</span>
                        </Link>
                    )}
                </span>
            </div>
        </li>
    )
}

export default function CrackedContributors(): JSX.Element | null {
    const { allForumContributor } = useStaticQuery(graphql`
        query CrackedContributors {
            allForumContributor {
                nodes {
                    profileId
                    firstName
                    lastName
                    color
                    gravatarURL
                    avatarUrl
                    topTopic {
                        label
                        slug
                        icon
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
                <h2 className="m-0 text-xl font-bold">Cracked contributors</h2>
                <Link
                    to="/forum"
                    className="shrink-0 whitespace-nowrap text-sm font-semibold text-primary hover:underline"
                >
                    Forum &rarr;
                </Link>
            </div>
            <p className="mb-0 mt-1 text-secondary">
                Thank you to everyone who answered another member's question in the forum this month.
            </p>
            <ul className="m-0 mt-5 grid list-none grid-cols-1 gap-4 p-0 @md:grid-cols-2 @3xl:grid-cols-4">
                {contributors.map((contributor) => (
                    <ContributorCard key={contributor.profileId} contributor={contributor} />
                ))}
            </ul>
        </section>
    )
}
