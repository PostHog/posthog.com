import React from 'react'
import qs from 'qs'
import useSWR from 'swr'
import { useUser } from 'hooks/useUser'
import { SQUEAK_HOST } from 'lib/strapi'
import { colors } from '@posthog/brand/colors'
import { useApp } from '../../../../../context/App'
import { LINE, INK, SHADOW, Pin } from '../ink'

/** Corn blue from @posthog/brand, `lighter`: the checklist's paper. The pad under it is the same paper, 8% darker. */
const CHECKLIST_PAPER = colors['corn-blue'].lighter
const CHECKLIST_PAD = '#9DCFDE'
/** Coral from @posthog/brand, `darker`: the red marker that ticks the boxes and says hello. */
const MARKER_RED = colors.coral.darker
const CHECKLIST_WIDTH = 305

/**
 * Whether a profile has posted or replied in the forum. One row is enough: the count comes back with it. Nothing is
 * fetched until there's a profile to ask about.
 */
function useHasForumActivity(profileId?: number): boolean {
    const query = qs.stringify(
        {
            pagination: { limit: 1 },
            fields: ['id'],
            filters: {
                $or: [{ profile: { id: { $eq: profileId } } }, { replies: { profile: { id: { $eq: profileId } } } }],
            },
        },
        { encodeValuesOnly: true }
    )
    const { data } = useSWR<{ meta?: { pagination?: { total?: number } } }>(
        profileId ? `${SQUEAK_HOST}/api/questions?${query}` : null,
        (url: string) => fetch(url).then((response) => response.json()),
        { revalidateOnFocus: false }
    )
    return (data?.meta?.pagination?.total ?? 0) > 0
}

/** A checkbox, ticked in red marker when the step is done. */
function Checkbox({ isDone }: { isDone: boolean }): JSX.Element {
    return (
        <svg aria-hidden="true" className="mt-1 shrink-0 overflow-visible" width={16} height={16} viewBox="0 0 16 16">
            <rect x="1.25" y="2.25" width="12.5" height="12.5" rx="1" fill="none" stroke="#000" strokeWidth={LINE} />
            {isDone && (
                <path
                    d="M3 8.6 L6.8 12.6 L15.6 1"
                    fill="none"
                    stroke={MARKER_RED}
                    strokeWidth={3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            )}
        </svg>
    )
}

/**
 * The steps into the community, as a to-do list on a notepad hanging off the bottom of the board. It reads the
 * signed-in profile: visiting PostHog.com is always done, the profile is done once someone is signed in, the forum
 * once they've posted or replied there, and Discord once it's connected to their profile. Signed in, it says
 * hi by first name in red marker. Until it's done, creating a profile is a button that opens sign in. The forum and
 * the Discord steps aren't links: the sticky note and the personals ad on the board already are.
 */
export default function CommunityChecklist(): JSX.Element {
    const { user } = useUser()
    const { openSignIn } = useApp()
    const profile = user?.profile
    const hasPosted = useHasForumActivity(profile?.id)
    const steps: { label: string; isDone: boolean; onClick?: () => void; hello?: string }[] = [
        { label: 'Visit PostHog.com', isDone: true },
        {
            label: 'Create community profile',
            isDone: !!user,
            onClick: () => {
                window.posthog?.capture('learn_community_action', { action: 'create_profile_click' })
                openSignIn()
            },
            hello: profile?.firstName ? `Hi ${profile.firstName}!` : undefined,
        },
        { label: 'Post in the forum', isDone: hasPosted },
        { label: 'Connect Discord', isDone: !!profile?.discordId },
    ]
    const marker = { fontFamily: "'Permanent Marker', sans-serif" }
    return (
        <div className="relative -rotate-[0.5deg] !text-black" style={{ width: CHECKLIST_WIDTH + 4 }}>
            {/* The pad: the next sheet, peeking out behind. */}
            <div
                aria-hidden="true"
                className={`absolute inset-0 left-1 top-1 ${INK}`}
                style={{ backgroundColor: CHECKLIST_PAD, boxShadow: `0 4px 0 ${SHADOW}` }}
            />
            <ul
                aria-label="Join the PostHog community"
                className={`relative m-0 flex list-none flex-col gap-1.5 px-[22px] py-[26px] ${INK}`}
                style={{ width: CHECKLIST_WIDTH, backgroundColor: CHECKLIST_PAPER }}
            >
                {steps.map(({ label, isDone, onClick, hello }) => {
                    const row = (
                        <>
                            <Checkbox isDone={isDone} />
                            <span className="flex min-w-0 flex-col gap-0.5" style={marker}>
                                <span className="text-[18px] leading-6 group-hover:underline">{label}</span>
                                {isDone && hello && (
                                    <span
                                        className="rotate-[-3deg] self-start text-[18.5px] leading-[27px]"
                                        style={{ color: MARKER_RED }}
                                    >
                                        {hello}
                                    </span>
                                )}
                            </span>
                            <span className="sr-only">{isDone ? '(done)' : '(to do)'}</span>
                        </>
                    )
                    return (
                        <li key={label} className="m-0 border-b border-black/45 pb-[3px] pt-2">
                            {/* A step to do is one button, checkbox and words, so the whole step takes the pointer. */}
                            {!isDone && onClick ? (
                                <button
                                    type="button"
                                    onClick={onClick}
                                    className="group flex w-full cursor-pointer gap-2.5 text-left !text-black"
                                >
                                    {row}
                                </button>
                            ) : (
                                <span className="flex gap-2.5">{row}</span>
                            )}
                        </li>
                    )
                })}
            </ul>
            <Pin color="orange" />
        </div>
    )
}
