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

const POSTCARD_TILTS = ['-rotate-1', 'rotate-[0.75deg]', '-rotate-[0.5deg]', 'rotate-1']

function ThankYouPostcard({
    name,
    profile,
    subject,
    permalink,
    position,
}: {
    name: string
    profile: unknown
    subject: string
    permalink: string
    position: number
}): JSX.Element {
    return (
        <li
            className={`relative rounded-sm border border-primary bg-primary p-4 pr-20 shadow-sm transition-transform hover:rotate-0 ${
                POSTCARD_TILTS[position % POSTCARD_TILTS.length]
            }`}
        >
            <span className="absolute right-3 top-3 rotate-3 rounded-sm border-2 border-dashed border-primary bg-accent p-1">
                <ProfileAvatar profile={profile} className="size-10" photoOnly />
            </span>
            <span className="block text-sm text-secondary">Thank you,</span>
            <span className="block truncate text-lg font-bold leading-tight">{name}</span>
            <span className="mt-3 block border-t border-dashed border-primary pt-2 text-sm text-secondary">
                for answering{' '}
                <Link
                    to={`/forum/p/${permalink}`}
                    className="font-semibold !text-primary after:absolute after:inset-0 hover:underline"
                >
                    {subject || 'Untitled thread'}
                </Link>
            </span>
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
            <h2 className="m-0 text-xl font-bold">Thank you</h2>
            <ul className="m-0 mt-5 grid list-none grid-cols-1 gap-5 p-0 @md:grid-cols-2 @3xl:grid-cols-3">
                {contributors.map((contributor, position) => (
                    <ThankYouPostcard
                        key={contributor.profileId}
                        name={displayName(contributor)}
                        profile={{
                            id: contributor.profileId,
                            gravatarURL: contributor.gravatarURL,
                            avatar: { url: contributor.avatarUrl },
                            attributes: { color: contributor.color },
                        }}
                        subject={contributor.answer.subject}
                        permalink={contributor.answer.permalink}
                        position={position}
                    />
                ))}
            </ul>
        </section>
    )
}
