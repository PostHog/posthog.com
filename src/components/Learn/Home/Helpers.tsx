import React from 'react'
import useSWR from 'swr'
import dayjs from 'dayjs'
import Link from 'components/Link'
import TopicIcon from 'components/Forum/TopicIcon'
import { ProfileAvatar } from 'components/Forum/PostRow'
import { ProfileData, StrapiRecord } from 'lib/strapi'

const MAX_HELPERS_SHOWN = 8

type Helper = {
    replyCount: number
    topTopic: { label: string; slug: string; icon: string | null } | null
    profile: StrapiRecord<
        Pick<ProfileData, 'firstName' | 'lastName' | 'avatar' | 'gravatarURL'> & { color: string | null }
    >
}

type HelpersResponse = { data?: { month: string; helpers: Helper[] } }

const fetchHelpers = async (url: string): Promise<HelpersResponse> => {
    const response = await fetch(url)
    if (!response.ok) throw new Error(`Failed to fetch forum helpers: ${response.status}`)
    return response.json()
}

function HelperCard({ helper }: { helper: Helper }): JSX.Element {
    const { profile, topTopic, replyCount } = helper
    const { firstName, lastName } = profile.attributes
    const name = [firstName, lastName].filter(Boolean).join(' ') || 'Anonymous'
    return (
        <li className="flex flex-col rounded-md border border-primary bg-primary p-4">
            <div className="flex items-center gap-3">
                <ProfileAvatar profile={profile} className="size-10" />
                <div className="min-w-0">
                    <Link
                        to={`/community/profiles/${profile.id}`}
                        className="block truncate font-bold leading-tight !text-primary hover:underline"
                    >
                        {name}
                    </Link>
                    {topTopic && (
                        <Link
                            to={`/forum/t/${topTopic.slug}`}
                            className="mt-0.5 inline-flex items-center gap-1 text-sm !text-secondary hover:underline"
                        >
                            <TopicIcon icon={topTopic.icon} className="size-4" />
                            {topTopic.label}
                        </Link>
                    )}
                </div>
            </div>
            <p className="m-0 mt-3 text-sm font-bold tabular-nums">
                {replyCount} {replyCount === 1 ? 'answer' : 'answers'}
            </p>
        </li>
    )
}

export default function Helpers(): JSX.Element | null {
    const { data: response } = useSWR(`${process.env.GATSBY_SQUEAK_API_HOST}/api/forum-helpers`, fetchHelpers)
    const helpers = response?.data?.helpers?.slice(0, MAX_HELPERS_SHOWN) ?? []
    if (!response?.data || helpers.length === 0) return null
    const { month } = response.data
    return (
        <section className="mt-12">
            <div className="flex items-baseline justify-between gap-4">
                <h2 className="m-0 text-xl font-bold">Helpers</h2>
                <Link
                    to="/forum"
                    className="shrink-0 whitespace-nowrap text-sm font-semibold text-primary hover:underline"
                >
                    Forum &rarr;
                </Link>
            </div>
            <p className="mb-0 mt-1 text-secondary">
                Community members who answered other people's questions in {dayjs(`${month}-01`).format('MMMM')}. Thank
                you.
            </p>
            <ul className="m-0 mt-5 grid list-none grid-cols-1 gap-4 p-0 @md:grid-cols-2 @3xl:grid-cols-4">
                {helpers.map((helper) => (
                    <HelperCard key={helper.profile.id} helper={helper} />
                ))}
            </ul>
        </section>
    )
}
