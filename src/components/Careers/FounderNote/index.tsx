import React from 'react'
import { IconChat, IconHeart, IconRefresh, IconTrends } from '@posthog/icons'
import { Avatar } from 'components/UI/Avatar'
import Link from 'components/Link'
import { scrollToElement } from 'components/ScrollToElement'
import { Card } from 'components/UI/Card'

const AVATAR =
    'https://res.cloudinary.com/dmukukwp6/image/upload/c_fill,g_face,w_144,h_144,q_auto,f_auto/james_d85531b8d0.jpg'
const BANNER =
    'https://res.cloudinary.com/dmukukwp6/image/upload/w_560,q_auto,f_auto/james_social_banner_e60b66da8f.jpg'

type Post = { lines: string[]; list?: string[]; stats: [number, number, string, string] }

const posts: Post[] = [
    {
        lines: ['yo, i’m james, one of the two co-founders, and there are a lot of things i can’t offer you…'],
        list: [
            'we don’t offer career progression frameworks',
            'we don’t offer mentorship',
            'we don’t offer lots of meetings',
            'we don’t hold back if we think something is wrong',
            'i don’t offer many capital letters',
        ],
        stats: [48, 112, '1.4K', '210K'],
    },
    {
        lines: [
            'if you join, my job is to provide an environment where we coach you to build the best products you can.',
        ],
        stats: [12, 64, '902', '188K'],
    },
    {
        lines: ['it looks like:'],
        list: [
            'high expectations – you decide what to ship, ship fast, then iterate with users',
            'coaching for your team in the early days of a new product',
            'growth reviews when your product is popular enough to scale or split',
            'lots of deep work time',
            'constructive feedback, and encouragement for crazy ideas',
            'lots of weird inside jokes',
        ],
        stats: [31, 97, '1.1K', '176K'],
    },
    {
        lines: [
            'shipping products and learning from them is how you progress your career. anything else is a means to this end.',
        ],
        stats: [9, 58, '840', '161K'],
    },
    {
        lines: [
            'outside engineering, it’s exactly the same.',
            'come work with people that are truly great at, and focused on, what they do.',
        ],
        stats: [22, 133, '2.3K', '158K'],
    },
]

const JamesAvatar = ({ className }: { className?: string }) => (
    <Avatar.Root size="lg" className={className}>
        <Avatar.Image src={AVATAR} alt="" />
        <Avatar.Fallback>JH</Avatar.Fallback>
    </Avatar.Root>
)

const APPLY_NUDGE = 'yo, just apply already!'

const Stats = ({ stats: [replies, reposts, likes, views] }: Pick<Post, 'stats'>) => (
    <div className="mt-3 flex max-w-sm justify-between text-[13px] text-secondary">
        {[
            { Icon: IconChat, value: replies, label: 'Reply' },
            { Icon: IconRefresh, value: reposts, label: 'Repost' },
            { Icon: IconHeart, value: likes, label: 'Like' },
            { Icon: IconTrends, value: views, label: 'Views' },
        ].map(({ Icon, value, label }) => (
            <button
                key={label}
                type="button"
                aria-label={`${label} (${value})`}
                onClick={() => alert(APPLY_NUDGE)}
                className="flex items-center gap-1.5 hover:text-primary"
            >
                <Icon className="size-[18px]" />
                {value}
            </button>
        ))}
    </div>
)

export const FounderNote = () => {
    return (
        <section className="not-prose @container">
            <h2 className="m-0 text-center text-4xl font-bold leading-tight">
                This message brought to you by our co-founder
            </h2>
            <div className="mt-8 grid items-start justify-center gap-6 @3xl:grid-cols-[17rem_minmax(0,38rem)]">
                <Card.Root padding="none" className="overflow-hidden @3xl:sticky @3xl:top-8">
                    <div className="p-1.5 pb-0">
                        <img src={BANNER} alt="" className="block h-20 w-full rounded-[4px] object-cover" />
                    </div>
                    <div className="px-4 pb-4">
                        <div className="-mt-9 flex items-end justify-between">
                            <JamesAvatar className="size-[72px] ring-4 ring-[rgb(var(--bg))]" />
                            <Link
                                to="#roles"
                                onClick={(event) => {
                                    event.preventDefault()
                                    scrollToElement('roles')
                                }}
                                className="rounded-full bg-[rgb(var(--text-primary))] px-4 py-1.5 text-sm font-bold text-[rgb(var(--bg))] hover:text-[rgb(var(--bg))]"
                            >
                                Apply
                            </Link>
                        </div>
                        <p className="m-0 mt-3 text-lg font-bold leading-tight">🦔 james hawkins</p>
                        <p className="m-0 text-sm text-secondary">@james406</p>
                        <p className="m-0 mt-3 text-[15px] leading-snug">
                            co-founder @posthog. building uber for dogs, where dogs are the drivers.
                        </p>
                        <p className="m-0 mt-3 text-sm text-secondary">remote · joined january 2020</p>
                        <p className="m-0 mt-2 text-sm">
                            <strong>0</strong> <span className="text-secondary">middle managers</span>
                            <strong className="ml-3">∞</strong> <span className="text-secondary">inside jokes</span>
                        </p>
                    </div>
                </Card.Root>
                <ol className="m-0 list-none space-y-3 p-0">
                    {posts.map(({ lines, list, stats }, index) => (
                        <li key={index}>
                            <Card.Root appearance="glass" className="flex-row gap-3">
                                <div className="flex flex-col items-center">
                                    <JamesAvatar className="shrink-0" />
                                </div>
                                <div className="min-w-0 flex-1 text-[15px] leading-[1.4]">
                                    <p className="m-0 flex items-baseline gap-1 text-[15px]">
                                        <span className="font-bold">🦔 james hawkins</span>
                                        <span className="truncate text-secondary">
                                            @james406 · {index + 1}/{posts.length}
                                        </span>
                                    </p>
                                    {lines.map((line) => (
                                        <p key={line} className="m-0 mt-0.5">
                                            {line}
                                        </p>
                                    ))}
                                    {list && (
                                        <ul className="m-0 mt-2 list-none space-y-1 p-0">
                                            {list.map((item) => (
                                                <li key={item} className="flex gap-2">
                                                    <span className="text-secondary">–</span>
                                                    <span>{item}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                    <Stats stats={stats} />
                                </div>
                            </Card.Root>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    )
}
