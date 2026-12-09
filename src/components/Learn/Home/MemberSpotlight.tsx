import React from 'react'
import { Logo } from '@posthog/brand/logo'
import { Badge } from 'components/UI/Badge'
import { POSTHOG_DISCORD_INVITE_URL } from './useDiscordSessions'

// The member and the copy live in contents/learn/discorder-of-the-week.json, so a weekly swap is a content
// change. Only publish a member after they say yes, and use their own avatar and words.
import spotlight from '../../../../contents/learn/discorder-of-the-week.json'

// Role dot colors. The content file names a key, because Tailwind does not scan JSON for class names.
// Brand palette colors only.
const ROLE_DOT: Record<string, string> = {
    teal: 'bg-brand-teal',
    tangerine: 'bg-brand-tangerine',
    violet: 'bg-brand-violet',
    blue: 'bg-brand-blue',
    yellow: 'bg-brand-yellow',
    green: 'bg-brand-green',
    coral: 'bg-brand-coral',
}

interface Spotlight {
    /** True while the file holds placeholder copy. Shows the "Sample data" badge. */
    sample: boolean
    /** The Monday of the spotlight week (YYYY-MM-DD). Not shown; it tells editors which week the file is for. */
    week: string
    displayName: string
    username: string
    avatar: string
    roles: { name: string; color: string }[]
    project: { name: string; url: string | null }
    why: string
    reactions: { emoji: string; count: number }[]
}

const SPOTLIGHT: Spotlight = spotlight

/** A small uppercase label, like the section labels in a Discord profile. */
function SectionLabel({ children }: { children: React.ReactNode }): JSX.Element {
    return <p className="m-0 text-xs font-bold uppercase tracking-wider text-white/60">{children}</p>
}

/** Why we picked them, as a message from the PostHog team in Discord, with reactions. */
function TeamMessage(): JSX.Element {
    return (
        <div>
            <SectionLabel>Why {SPOTLIGHT.displayName}?</SectionLabel>
            <div className="mt-2 flex gap-3">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white">
                    <Logo layout="logomark" size={26} title="PostHog" />
                </div>
                <div className="min-w-0">
                    <p className="m-0">
                        <span className="font-bold text-brand-yellow">PostHog</span>
                        <span className="ml-2 text-sm text-white/50">Today at 9:00 AM</span>
                    </p>
                    <p className="m-0 mt-0.5 text-lg text-white/90">{SPOTLIGHT.why}</p>
                    <ul className="m-0 mt-2 flex list-none flex-wrap gap-1 p-0">
                        {SPOTLIGHT.reactions.map(({ emoji, count }) => (
                            <li
                                key={emoji}
                                className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-2 py-1 text-sm"
                            >
                                <span className="text-lg leading-none" aria-hidden="true">
                                    {emoji}
                                </span>
                                <span className="text-sm font-bold text-white/80">{count}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    )
}

/**
 * One Discord member each week, shaped like a Discord full profile.
 * Who they are and what they are building on the left; why we picked them on the right.
 */
export default function MemberSpotlight(): JSX.Element {
    return (
        <section className="@container mb-12">
            <div className="flex flex-wrap items-center gap-2">
                <h2 className="m-0 text-xl font-bold">Discorder of the week</h2>
                {SPOTLIGHT.sample && (
                    <Badge color="lemon" appearance="soft">
                        Sample data
                    </Badge>
                )}
            </div>

            {/* No banner: the avatar sits half over the card's top edge, so the card starts lower to make room. */}
            <div className="mt-16 rounded-lg border-2 border-brand-teal bg-dark text-white shadow-lg">
                <div className="grid gap-5 px-5 pb-5 @2xl:grid-cols-[18rem_1fr] @2xl:gap-8">
                    <div>
                        <div className="relative -mt-14 size-24">
                            <img
                                src={SPOTLIGHT.avatar}
                                alt=""
                                className="size-24 rounded-full border-[6px] border-dark object-cover"
                            />
                            <span
                                className="absolute bottom-1 right-1 size-6 rounded-full border-4 border-dark bg-brand-green"
                                aria-label="Online"
                            />
                        </div>
                        <p className="m-0 mt-2 text-xl font-bold">{SPOTLIGHT.displayName}</p>
                        <p className="m-0 text-sm text-white/70">{SPOTLIGHT.username}</p>
                        <ul className="m-0 mt-3 flex list-none flex-wrap gap-1.5 p-0">
                            {SPOTLIGHT.roles.map((role) => (
                                <li
                                    key={role.name}
                                    className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-2 py-0.5 text-sm"
                                >
                                    <span
                                        className={`size-3 rounded-full ${ROLE_DOT[role.color] ?? 'bg-brand-teal'}`}
                                        aria-hidden="true"
                                    />
                                    {role.name}
                                </li>
                            ))}
                        </ul>
                        <p className="m-0 mt-3 text-white/70">
                            Building{' '}
                            <a
                                href={SPOTLIGHT.project.url ?? POSTHOG_DISCORD_INVITE_URL}
                                target="_blank"
                                rel="noreferrer"
                                className="font-bold !text-white/70 underline"
                            >
                                {SPOTLIGHT.project.name}
                            </a>
                        </p>
                    </div>
                    <div className="flex flex-col justify-center @2xl:border-l @2xl:border-white/10 @2xl:py-6 @2xl:pl-8">
                        <TeamMessage />
                    </div>
                </div>
            </div>
        </section>
    )
}
